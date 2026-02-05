import { Product } from "./page";
import { toast } from "sonner";

export const calculateTotal = (products: Product[]) => {
  return products.reduce((total, product) => {
    const quantity = product.quantity ?? 0;
    return total + product.price * quantity;
  }, 0);
};

export const calculateGST = (amount: number, rate: number) => {
  const gstAmount = (amount * rate) / 100;
  return gstAmount;
};

export const handleQuantityChange = (
  index: number,
  value: string,
  products: Product[],
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>
) => {
  let newQuantity = parseFloat(value);
  if (isNaN(newQuantity)) newQuantity = 0;
  const product = products[index];
  const maxQuantity = product.remaining_quantity;

  if (newQuantity > maxQuantity) {
    toast.error(
      "Quantity exceeds available amount: Only " +
        maxQuantity +
        " " +
        product.unit +
        " available for " +
        product.product_name
    );
    newQuantity = maxQuantity;
  }

  setProducts((currentProducts) => {
    const updatedProducts = [...currentProducts];
    updatedProducts[index] = {
      ...updatedProducts[index],
      quantity: newQuantity,
    };
    return updatedProducts;
  });
};
