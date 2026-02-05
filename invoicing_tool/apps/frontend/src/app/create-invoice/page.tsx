"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  ArrowLeft,
  Save,
  FileText,
  User,
  Calendar,
  Package2,
  ShoppingCart,
  AlertCircle,
  Loader2,
} from "lucide-react";
import Link from "next/link";
import { calculateGST, calculateTotal, handleQuantityChange } from "./utils";
import { fetchAllPersons, fetchAllVendors } from "../users/utils";
import { Person, Vendor } from "../users/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import apiFactory from "@/factories/apiFactory";
import API_ENDPOINTS from "@/lib/apiEndpoints";
import { extractErrorMessage } from "@/lib/utils";

export interface Product {
  product_id: string;
  product_name: string;
  price: number;
  unit: string;
  original_quantity: number;
  remaining_quantity: number;
  quantity: number;
}

export default function CreateInvoice() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [fileName, setFileName] = useState<string>("");
  const [clientId, setClientId] = useState<string>("");
  const [architectId, setArchitectId] = useState<string>("");
  const [vendorId, setVendorId] = useState<string>("");
  const [newProductName, setNewProductName] = useState("");
  const [newProductPrice, setNewProductPrice] = useState<number>(0);
  const [newProductUnit, setNewProductUnit] = useState("pcs");
  const [newProductQuantity, setNewProductQuantity] = useState<number>(0);
  const [isInitialized, setIsInitialized] = useState(false);
  const [persons, setPersons] = useState<Person[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [originalInvoiceId, setOriginalInvoiceId] = useState<string | null>(
    null
  );
  const [gstRates, setGstRates] = useState({
    cgst: 9,
    sgst: 9,
    igst: 0,
  });

  useEffect(() => {
    // Load data from localStorage
    const storedInventory = localStorage.getItem("uploadedInventory");
    const storedFileName = localStorage.getItem("fileName");
    const storedOriginalInvoiceId = localStorage.getItem("originalInvoiceId");

    if (!storedInventory) {
      toast.error("No data found: Please upload an Excel file first");
      router.push("/");
      return;
    }

    const loadPersons = async () => {
      try {
        setLoading(true);
        const personsData = await fetchAllPersons();
        setPersons(personsData);
      } catch (error) {
        toast.error("Failed to load clients and architects");
        console.error("Error loading persons:", error);
      } finally {
        setLoading(false);
      }
    };

    const loadVendors = async () => {
      try {
        setLoading(true);
        const vendorsData = await fetchAllVendors();
        setVendors(vendorsData);
      } catch (error) {
        toast.error("Failed to load vendors");
        console.error("Error loading vendors:", error);
      } finally {
        setLoading(false);
      }
    };

    try {
      const inventory = JSON.parse(storedInventory);
      const initializedInventory = inventory.map((product: any) => ({
        ...product,
        quantity: 0,
      }));
      setProducts(initializedInventory);
      setFileName(storedFileName || "");
      if (storedOriginalInvoiceId) {
        setOriginalInvoiceId(storedOriginalInvoiceId);
      }
      loadPersons();
      loadVendors();
      setIsInitialized(true);
    } catch (error) {
      toast.error("Error loading data: Please upload a valid Excel file");
      router.push("/");
    }
  }, [router]);

  useEffect(() => {
    if (isInitialized) {
      localStorage.removeItem("uploadedInventory");
      localStorage.removeItem("fileName");
      localStorage.removeItem("originalInvoiceId");
    }
  }, [isInitialized]);

  /**
   * Determines if the current invoice is a partial invoice based on product quantities
   * @returns {boolean} True if any product with quantity > 0 is not using its full available quantity
   */
  const isPartialInvoice = () => {
    const selectedProducts = products.filter(
      (product) => product.quantity || 0 > 0
    );

    // If no products are selected, it's not a partial invoice
    if (selectedProducts.length === 0) return false;

    // Check if any selected product is not using its full available quantity
    return selectedProducts.some(
      (product) => product.quantity || 0 < product.remaining_quantity
    );
  };

  /**
   * Adds a new product to the list of products
   *
   * Checks that all product fields have valid values before adding the product
   * to the list and resetting the input fields.
   *
   * @remarks
   * If any of the product fields are invalid, an error toast is shown instead.
   */
  const handleAddProduct = () => {
    if (!newProductName || newProductPrice <= 0 || newProductQuantity <= 0) {
      toast.error("Please fill all product fields with valid values");
      return;
    }

    const newProduct: Product = {
      product_id: `manual-${Date.now()}`,
      product_name: newProductName,
      price: newProductPrice,
      unit: newProductUnit,
      original_quantity: newProductQuantity,
      remaining_quantity: newProductQuantity,
      quantity: newProductQuantity,
    };

    setProducts((prev) => [...prev, newProduct]);
    setNewProductName("");
    setNewProductPrice(0);
    setNewProductUnit("pcs");
    setNewProductQuantity(0);
  };

  const handleSaveInvoice = async () => {
    setSubmitting(true);

    const selectedProducts = products.filter((product) => product.quantity > 0);
    if (selectedProducts.length === 0) {
      toast.error(
        "No products selected: Please enter quantities for at least one product"
      );
      setSubmitting(false);
      return;
    }

    if (!clientId || !architectId) {
      toast.error("Both Client and Architect names are required");
      setSubmitting(false);
      return;
    }

    const total = calculateTotal(products);
    const partial = isPartialInvoice();

    let invoiceReference = null;

    if (partial) {
      if (originalInvoiceId) {
        invoiceReference = originalInvoiceId;
      } else {
        invoiceReference = null;
      }
    }
    const totalGstAmount =
      calculateGST(total, gstRates.cgst) +
      calculateGST(total, gstRates.sgst) +
      calculateGST(total, gstRates.igst);

    // Create invoice object
    const invoice = {
      file_name: fileName,
      total,
      sgst_percentage: gstRates.sgst,
      cgst_percentage: gstRates.cgst,
      igst_percentage: gstRates.igst,
      total_gst_amount: totalGstAmount,
      client_id: clientId,
      architect_id: architectId,
      vendor_id: vendorId,
      is_partial_invoice: partial,
      original_invoice_reference: invoiceReference,
      items: selectedProducts.map((product) => ({
        product_id: product.product_id,
        product_name: product.product_name,
        price: product.price,
        unit: product.unit,
        quantity: product.quantity,
        total: product.price * product.quantity,
      })),
    };
    console.log("invoice", invoice);
    const response: any = await apiFactory(API_ENDPOINTS.BILLS.BASE, {
      method: "POST",
      body: invoice,
    });
    console.log("response", response);
    if (response.success) {
      toast.success("Invoice saved successfully");
      setSubmitting(false);

      //Navigate to the invoice view
      router.push(`/invoices/${response.data.invoice.id}`);
    } else {
      const errorMessage = extractErrorMessage(
        "Error creating invoice: ",
        response
      );
      setSubmitting(false);
      toast.error(errorMessage);
    }
  };

  const clients = persons.filter((person) => person.type === "CLIENT");
  const architects = persons.filter((person) => person.type === "ARCHITECT");

  return (
    <div className="min-h-screen w-full bg-slate-50 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-screen-2xl py-8">
        <div className="flex items-center mb-8 ">
          <Link href="/" className="mr-4">
            <Button
              variant="outline"
              size="icon"
              className="rounded-full shadow-sm hover:bg-slate-100"
            >
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-slate-800">
            Create New Invoice
          </h1>
          {fileName && (
            <div className="ml-4 flex items-center px-3 py-1 bg-sky-50 text-sky-700 rounded-full border border-sky-200">
              <FileText className="h-4 w-4 mr-2" />
              <span className="text-sm font-medium">{fileName}</span>
            </div>
          )}
        </div>

        <div className="space-y-8">
          <div className="w-7xl  gap-8">
            <div className="w-full overflow-hidden">
              <Card className="shadow-md border-slate-200 overflow-hidden">
                <CardHeader className="text-black">
                  <div className="flex items-center">
                    <Package2 className="h-5 w-5 mr-2" />
                    <CardTitle>Product Selection</CardTitle>
                  </div>
                  <CardDescription className="">
                    Enter quantities for the products you want to include in
                    this invoice
                  </CardDescription>
                </CardHeader>
                <CardContent className="pt-2">
                  <div className="rounded-md border border-slate-200 overflow-hidden">
                    <Table className="min-w-full">
                      <TableHeader className="bg-slate-50">
                        <TableRow>
                          <TableHead className="font-semibold">
                            Product Name
                          </TableHead>
                          <TableHead className="font-semibold w-36 text-center">
                            Price
                          </TableHead>
                          <TableHead className="font-semibold w-36 text-center">
                            Available
                          </TableHead>
                          <TableHead className="font-semibold w-36 text-center">
                            Quantity
                          </TableHead>
                          <TableHead className="font-semibold w-36 text-center">
                            Total
                          </TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {products.map((product, index) => (
                          <TableRow
                            key={product.product_id}
                            className="hover:bg-slate-50"
                          >
                            <TableCell className="font-medium text-slate-700 w-60 whitespace-normal break-words">
                              {product.product_name}
                            </TableCell>
                            <TableCell className="w-36 text-center">
                              ₹{product.price.toFixed(2)}
                            </TableCell>
                            <TableCell className="w-36 text-center">
                              <span className="inline-flex items-center px-2 py-1 rounded-full bg-slate-100 text-slate-700 text-xs font-medium">
                                {product.remaining_quantity} {product.unit}
                              </span>
                            </TableCell>
                            <TableCell className="w-36 text-center">
                              <Input
                                type="number"
                                min="0"
                                step="any"
                                value={product.quantity || 0}
                                max={product.remaining_quantity}
                                disabled={product.product_id.startsWith(
                                  "manual-"
                                )}
                                onChange={(e) =>
                                  handleQuantityChange(
                                    index,
                                    e.target.value,
                                    products,
                                    setProducts
                                  )
                                }
                                className="w-24 border-[#127285] focus:ring-[#127285] place-self-center"
                              />
                            </TableCell>
                            <TableCell className="font-semibold w-36 text-center">
                              ₹
                              {(product.price * product.quantity || 0).toFixed(
                                2
                              )}
                            </TableCell>
                          </TableRow>
                        ))}
                        {products.length === 0 && (
                          <TableRow>
                            <TableCell
                              colSpan={5}
                              className="text-center py-8 text-slate-500"
                            >
                              <div className="flex flex-col items-center">
                                <ShoppingCart className="h-8 w-8 mb-2 text-slate-400" />
                                No products available
                              </div>
                            </TableCell>
                          </TableRow>
                        )}
                      </TableBody>
                    </Table>
                    {originalInvoiceId === null && (
                      <Card className="w-full bg-muted/30 shadow-sm p-4 rounded-2xl">
                        <CardHeader>
                          <CardTitle className="text-lg font-semibold">
                            Manually Add New Product
                          </CardTitle>
                        </CardHeader>
                        <CardContent className="grid gap-4 grid-cols-1 md:grid-cols-5">
                          <div className="space-y-1">
                            <Label>Product Name</Label>
                            <Input
                              placeholder="e.g. Cement"
                              value={newProductName}
                              onChange={(e) =>
                                setNewProductName(e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Price per Unit</Label>
                            <Input
                              type="number"
                              placeholder="e.g. 1000"
                              value={newProductPrice}
                              onChange={(e) =>
                                setNewProductPrice(parseFloat(e.target.value))
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Unit</Label>
                            <Input
                              placeholder="e.g. bag"
                              value={newProductUnit}
                              onChange={(e) =>
                                setNewProductUnit(e.target.value)
                              }
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Invoiceing Quantity</Label>
                            <Input
                              type="number"
                              placeholder="e.g. 5"
                              value={newProductQuantity}
                              onChange={(e) =>
                                setNewProductQuantity(parseInt(e.target.value))
                              }
                            />
                          </div>
                          <div className="flex items-end pt-1">
                            <Button
                              onClick={handleAddProduct}
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                            >
                              Add Product
                            </Button>
                          </div>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Customer Info and Invoice Summary in a single row */}
          <div className="w-7xl grid grid-cols-1 md:grid-cols-2 gap-8 mt-8">
            {/* Customer Information Card */}
            <Card className="shadow-md border-slate-200">
              <CardHeader>
                <div className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  <CardTitle>Client & Architect Info</CardTitle>
                </div>
                <CardDescription>
                  Enter client and architect names
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clientId" className="text-slate-700">
                    Client
                  </Label>
                  <div className="relative">
                    <Select
                      value={clientId}
                      onValueChange={(value) => setClientId(value)}
                    >
                      <SelectTrigger className="w-full pl-10">
                        <SelectValue placeholder="Select client" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading" disabled>
                            Loading clients...
                          </SelectItem>
                        ) : clients.length > 0 ? (
                          clients.map((client) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name} - {client.address}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-clients" disabled>
                            No clients available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <User className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="architectId" className="text-slate-700">
                    Architect
                  </Label>
                  <div className="relative">
                    <Select
                      value={architectId}
                      onValueChange={(value) => setArchitectId(value)}
                    >
                      <SelectTrigger className="w-full pl-10">
                        <SelectValue placeholder="Select architect" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading" disabled>
                            Loading architects...
                          </SelectItem>
                        ) : architects.length > 0 ? (
                          architects.map((architect) => (
                            <SelectItem key={architect.id} value={architect.id}>
                              {architect.name} - {architect.address}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-architects" disabled>
                            No architects available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <User className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="vendorId" className="text-slate-700">
                    Vendor
                  </Label>
                  <div className="relative">
                    <Select
                      value={vendorId}
                      onValueChange={(value) => setVendorId(value)}
                    >
                      <SelectTrigger className="w-full pl-10">
                        <SelectValue placeholder="Select Vendor" />
                      </SelectTrigger>
                      <SelectContent>
                        {loading ? (
                          <SelectItem value="loading" disabled>
                            Loading Vendors...
                          </SelectItem>
                        ) : vendors.length > 0 ? (
                          vendors.map((vendor) => (
                            <SelectItem key={vendor.id} value={vendor.id}>
                              {vendor.name} - {vendor.primary_email}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="no-vendors" disabled>
                            No vendors available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                    <User className="h-4 w-4 absolute left-3 top-3 text-slate-400" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Invoice Summary Card */}
            <Card className="shadow-md border-slate-200">
              <CardHeader className="">
                <CardTitle>Invoice Summary</CardTitle>
              </CardHeader>
              <CardContent className="">
                <div className="space-y-4">
                  <div className="flex justify-between text-slate-700">
                    <span>Subtotal:</span>
                    <span>₹{calculateTotal(products).toFixed(2)}</span>
                  </div>

                  {/* GST Input Fields */}
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label
                        htmlFor="cgst"
                        className="text-sm text-slate-600 block mb-1"
                      >
                        CGST %
                      </label>
                      <input
                        type="number"
                        id="cgst"
                        className="w-full border rounded p-2 text-sm"
                        value={gstRates.cgst}
                        onChange={(e) =>
                          setGstRates({
                            ...gstRates,
                            cgst: parseFloat(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="sgst"
                        className="text-sm text-slate-600 block mb-1"
                      >
                        SGST %
                      </label>
                      <input
                        type="number"
                        id="sgst"
                        className="w-full border rounded p-2 text-sm"
                        value={gstRates.sgst}
                        onChange={(e) =>
                          setGstRates({
                            ...gstRates,
                            sgst: parseFloat(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="igst"
                        className="text-sm text-slate-600 block mb-1"
                      >
                        IGST %
                      </label>
                      <input
                        type="number"
                        id="igst"
                        className="w-full border rounded p-2 text-sm"
                        value={gstRates.igst}
                        onChange={(e) =>
                          setGstRates({
                            ...gstRates,
                            igst: parseFloat(e.target.value) || 0,
                          })
                        }
                      />
                    </div>
                  </div>

                  {/* GST Calculations */}
                  <div className="flex justify-between text-slate-700">
                    <span>CGST ({gstRates.cgst}%):</span>
                    <span>
                      ₹
                      {calculateGST(
                        calculateTotal(products),
                        gstRates.cgst
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>SGST ({gstRates.sgst}%):</span>
                    <span>
                      ₹
                      {calculateGST(
                        calculateTotal(products),
                        gstRates.sgst
                      ).toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-700">
                    <span>IGST ({gstRates.igst}%):</span>
                    <span>
                      ₹
                      {calculateGST(
                        calculateTotal(products),
                        gstRates.igst
                      ).toFixed(2)}
                    </span>
                  </div>

                  <div className="h-px bg-slate-200" />
                  <div className="flex justify-between font-bold text-lg text-slate-800">
                    <span>Total (Inc. GST):</span>
                    <span>
                      ₹
                      {(
                        calculateTotal(products) +
                        calculateGST(calculateTotal(products), gstRates.cgst) +
                        calculateGST(calculateTotal(products), gstRates.sgst) +
                        calculateGST(calculateTotal(products), gstRates.igst)
                      ).toFixed(2)}
                    </span>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="pt-2">
                <Button
                  onClick={handleSaveInvoice}
                  disabled={submitting}
                  className="w-full bg-[#127285] hover:bg-[#0d5a69] text-white font-medium py-6 rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                >
                  {submitting ? (
                    <div className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Saving...</span>
                    </div>
                  ) : (
                    "Save Invoice"
                  )}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
