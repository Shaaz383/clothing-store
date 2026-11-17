"use client";

import dynamic from "next/dynamic";
import CartBar from "./CartBar";
import { useCart } from "./CartProvider";

// The cart drawer (form, payment, success animation) is the heaviest client
// piece, so it is only downloaded the first time someone opens the cart.
const CartDrawer = dynamic(() => import("./CartDrawer"), { ssr: false });

export default function CartRoot() {
  const { everOpened } = useCart();
  return (
    <>
      <CartBar />
      {everOpened ? <CartDrawer /> : null}
    </>
  );
}
