import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface CartItem {
  id: string;
  code: string;
  name: string;
  price: number;
  quantity: number;
  thumbnail: string;
}

export interface CartState {
  items: CartItem[];
  itemsCount: number;
  subTotal: number;
  totalPrice: number;
  shippingCharge: number;
}

const initialState: CartState = {
  items: [],
  itemsCount: 0,
  shippingCharge: 50,
  subTotal: 0,
  totalPrice: 0,
};

function recalculateTotals(state: CartState) {
  state.itemsCount = state.items.length;
  state.subTotal = state.items.reduce((acc, item) => acc + item.price * item.quantity, 0);
  state.totalPrice =
    state.items.length > 0 ? state.subTotal + state.shippingCharge : 0;
}

const cartSlice = createSlice({
  name: "cart",
  initialState,
  reducers: {
    addToCart: (state, action: PayloadAction<CartItem>) => {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (existingItem) {
        existingItem.quantity += action.payload.quantity;
      } else {
        state.items.push(action.payload);
      }

      recalculateTotals(state);
    },

    updateCartQuantity: (
      state,
      action: PayloadAction<{ id: string; quantity: number }>
    ) => {
      const target = state.items.find((item) => item.id === action.payload.id);
      if (!target) return;

      if (action.payload.quantity <= 0) {
        state.items = state.items.filter((item) => item.id !== action.payload.id);
      } else {
        target.quantity = action.payload.quantity;
      }

      recalculateTotals(state);
    },

    removeFromCart: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((item) => item.id !== action.payload);
      recalculateTotals(state);
    },

    clearCart: (state) => {
      state.items = [];
      state.itemsCount = 0;
      state.subTotal = 0;
      state.totalPrice = 0;
    },
  },
});

export const { addToCart, updateCartQuantity, removeFromCart, clearCart } =
  cartSlice.actions;

export default cartSlice.reducer;
