import { InvoicesRepository, InventoryRepository } from './invoice.repository';
import { Injectable, NotFoundException } from '@nestjs/common';
import { pick } from 'lodash';
import * as bcrypt from 'bcryptjs';
import { UserRole } from '@prisma/client';
import { CreateInvoiceDto, CreateProductDto } from './dto/create-invoice.dto';
import { first } from 'rxjs';
import { InvoicePdfService } from 'src/common/pdf/pdf-generation.service';
import { MailService } from 'src/common/mail/mail.service';

@Injectable()
export class InvoicesService {
  constructor(
    private readonly InvoicesRepository: InvoicesRepository,
    private readonly InventoryRepository: InventoryRepository,
    private readonly InvoicePdfService: InvoicePdfService,
    private readonly mailService: MailService,
  ) {}

  /**
   * Fetches invoices with pagination and search
   *
   * @param req The request object containing the pagination and search query
   * @returns A paginated list of invoices with the user roles and user details
   */
  async getInvoices(req: any) {
    const where: any = {
      ...(req.pagination.search
        ? {
            OR: [
              {
                file_name: {
                  contains: req.pagination.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    // If the user is not SUPER_ADMIN or APPROVER, restrict invoices to only those they created
    if (
      req.user.role !== UserRole.SUPER_ADMIN &&
      req.user.role !== UserRole.APPROVER
    ) {
      where.created_by = req.user.id;
    }

    return await this.InvoicesRepository.findWithPagination(
      req.pagination,
      where,
      undefined,
      undefined,
    );
  }

  async getInvoiceById(id: string) {
    const invoice = await this.InvoicesRepository.findFirst({
      where: { id },
      include: {
        items: true,
        client: true,
        architect: true,
        vendor: true,
        user: { select: { first_name: true, last_name: true, email: true } },
      },
    });
    if (!invoice) {
      throw new NotFoundException(`invoice with ID ${id} not found`);
    }
    return invoice;
  }

  async getProductsById(id: string) {
    const product = await this.InventoryRepository.findFirst({
      where: { file_name: id },
      include: {
        inventoryEntries: true,
      },
    });
    if (!product) {
      throw new NotFoundException(`product with ID ${id} not found`);
    }
    return product;
  }

  /**
   * Fetches products with pagination and search
   *
   * The method applies a search filter on `file_name` if the requesting user provides a search query.
   * Additionally, it restricts the products to those created by the user if the user is not SUPER_ADMIN or APPROVER.
   *
   * @param req The request object containing the pagination, search query, and user information
   * @returns A paginated list of products with inventory entries
   */
  async getProducts(req: any) {
    const where: any = {
      ...(req.pagination.search
        ? {
            OR: [
              {
                file_name: {
                  contains: req.pagination.search,
                  mode: 'insensitive',
                },
              },
            ],
          }
        : {}),
    };

    if (
      req.user.role !== UserRole.SUPER_ADMIN &&
      req.user.role !== UserRole.APPROVER
    ) {
      where.created_by = req.user.id;
    }

    return await this.InventoryRepository.findWithPagination(
      req.pagination,
      where,
      undefined,
      {
        inventoryEntries: true,
      },
    );
  }

  /**
   * Approves a invoice. Only invoices with status PENDING_APPROVAL can be approved.
   *
   * @param id The id of the invoice to approve
   * @returns A promise with the result of the update operation. If the invoice is not found or it is already approved, the promise will be resolved with an object with success = false and an error message.
   */
  async approveInvoice(id: string) {
    const invoice = await this.InvoicesRepository.findFirst({
      where: { id },
    });

    if (!invoice) {
      return {
        success: false,
        message: `Invoice with ID ${id} not found`,
        error: 'file not found',
      };
    }

    // Only approve invoices that are pending approval
    if (invoice.status !== 'PENDING_APPROVAL') {
      return {
        success: false,
        message: `Invoice is Already Approved`,
        error: 'Invoice is Already Approved',
      };
    }

    const updatedInvoice = await this.InvoicesRepository.update({
      where: { id },
      data: {
        status: 'APPROVED',
      },
      include: {
        items: true,
        client: true,
        architect: true,
        vendor: true,
        user: {
          select: { first_name: true, last_name: true, email: true },
        },
      },
    });

    const pdfBuffer =
      await this.InvoicePdfService.generateInvoicePdf(updatedInvoice);

    await this.mailService.sendInvoiceCreatedMail(updatedInvoice, [
      {
        filename: `INV_${new Date().getFullYear()}-${new Date().getFullYear() + 1}.pdf`,
        content: pdfBuffer,
      },
    ]);

    return updatedInvoice;
  }

  /**
   * Creates a new invoice and related invoice items, and updates the inventory quantities for each item
   *
   * The method uses a transaction to ensure data consistency. If any step fails, the transaction is rolled back.
   *
   * 1. Creates the invoice
   * 2. Creates invoice items using the `items` array
   * 3. Updates the inventory quantities for each item in the `items` array
   *
   * @param createInvoiceDto The payload for creating a invoice
   * @param req The request object with user information
   * @returns A success message and the created invoice and invoice items, or an error message
   */
  async createInvoice(createInvoiceDto: CreateInvoiceDto, req: any) {
    const {
      file_name,
      total,
      sgst_percentage,
      cgst_percentage,
      igst_percentage,
      total_gst_amount,
      client_id,
      architect_id,
      vendor_id,
      is_partial_invoice,
      original_invoice_reference,
      items,
    } = createInvoiceDto;

    try {
      // Use a transaction to ensure data consistency
      const result = await this.InvoicesRepository.prisma.$transaction(
        async (prisma) => {
          let partial_status;
          if (is_partial_invoice) {
            const latestPartialInvoice = await prisma.invoice.findFirst({
              where: {
                file_name,
                is_partial_invoice: true,
                NOT: {
                  partial_status: null,
                },
              },
              orderBy: {
                created_at: 'desc',
              },
            });

            partial_status =
              latestPartialInvoice &&
              latestPartialInvoice.partial_status !== null
                ? latestPartialInvoice?.partial_status + 1
                : 1;
          }

          // 1. Create the invoice
          const invoice = await prisma.invoice.create({
            data: {
              file_name,
              total,
              sgst_percentage,
              cgst_percentage,
              igst_percentage,
              total_gst_amount,
              client_id,
              architect_id,
              vendor_id,
              is_partial_invoice,
              original_invoice_reference,
              partial_status,
              created_by: req.user.id,
              status:
                req.user.role === UserRole.SUPER_ADMIN ||
                req.user.role === UserRole.APPROVER
                  ? 'APPROVED'
                  : 'PENDING_APPROVAL',
            },
          });

          // 2. Create invoice items
          const invoiceItems = await prisma.invoiceItem.createMany({
            data: items.map((item) => ({
              invoice_id: invoice.id,
              product_id: item.product_id,
              product_name: item.product_name,
              price: item.price,
              unit: item.unit,
              quantity: item.quantity,
              total: item.total,
            })),
          });

          // 3. Update inventory quantities for each item
          for (const item of items) {
            let inventory = await prisma.productInventory.findFirst({
              where: {
                file_name,
                product_id: item.product_id,
              },
            });

            if (!inventory) {
              inventory = await prisma.productInventory.create({
                data: {
                  product_id: item.product_id,
                  product_name: item.product_name,
                  price: item.price,
                  unit: item.unit,
                  original_quantity: item.quantity,
                  remaining_quantity: 0,
                  file_name: file_name,
                },
              });
            } else {
              if (inventory.remaining_quantity < item.quantity) {
                throw new Error(
                  `Insufficient quantity for product: ${item.product_name}. Available: ${inventory.remaining_quantity}, Requested: ${item.quantity}`,
                );
              }

              await prisma.productInventory.update({
                where: {
                  id: inventory.id,
                },
                data: {
                  remaining_quantity:
                    inventory.remaining_quantity - item.quantity,
                },
              });
            }
          }

          return { invoice, itemsCount: invoiceItems.count };
        },
      );
      if (result.invoice.status === 'APPROVED') {
        const id = result.invoice.id;
        const invoice = await this.InvoicesRepository.findFirst({
          where: { id },
          include: {
            items: true,
            client: true,
            architect: true,
            vendor: true,
            user: {
              select: { first_name: true, last_name: true, email: true },
            },
          },
        });
        if (!invoice) {
          throw new NotFoundException(`invoice with ID ${id} not found`);
        }

        const pdfBuffer =
          await this.InvoicePdfService.generateInvoicePdf(invoice);

        await this.mailService.sendInvoiceCreatedMail(invoice, [
          {
            filename: `INV_${new Date().getFullYear()}-${new Date().getFullYear() + 1}.pdf`,
            content: pdfBuffer,
          },
        ]);
      }
      return {
        success: true,
        message: 'Invoice created successfully',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create invoice',
        error: error.message,
      };
    }
  }

  /**
   * Creates a new product and related inventory entries
   *
   * @param dto The payload for creating a product and related inventory entries
   * @param req The request object with user information
   * @returns A success message and the created product and inventory entries, or an error message
   */
  async createProduct(dto: CreateProductDto, req: any) {
    const { file_name, inventoryEntries } = dto;
    const record = await this.InventoryRepository.findFirst({
      where: { file_name },
    });

    if (record) {
      return {
        success: false,
        message: 'A product with this file name already exists',
        error: 'Duplicate file name',
      };
    }

    try {
      const result = await this.InventoryRepository.prisma.$transaction(
        async (prisma) => {
          // Create the product
          const product = await prisma.product.create({
            data: {
              file_name,
              created_by: req.user.id,
            },
          });

          // Create related inventory entries
          const inventory = await prisma.productInventory.createMany({
            data: inventoryEntries.map((entry) => ({
              product_id: entry.product_id,
              product_name: entry.product_name,
              price: entry.price,
              unit: entry.unit,
              original_quantity: entry.original_quantity,
              remaining_quantity: entry.remaining_quantity,
              file_name: product.file_name,
            })),
          });

          return { product, inventory };
        },
      );

      return {
        success: true,
        message: 'Product and inventory entries created successfully',
        data: result,
      };
    } catch (error) {
      return {
        success: false,
        message: 'Failed to create product and inventory entries',
        error: error.message,
      };
    }
  }
}
