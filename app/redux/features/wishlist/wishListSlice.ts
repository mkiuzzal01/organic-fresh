import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface Product {
    id: string;
    slug: string;
    name: string;
    price: number;
    thumbnail: string;
    mainCategory: string;
}

export interface WishListState {
    items: Product[];
    itemsCount: number;
}

const initialState: WishListState = {
    items: [],
    itemsCount: 0,
};

const wishListSlice = createSlice({
    name: "wishlist",
    initialState,
    reducers: {
        addToWishList: (state, action: PayloadAction<Product>) => {
            const exists = state.items.some(
                (item) => item.id === action.payload.id
            );

            if (!exists) {
                state.items.push(action.payload);
                state.itemsCount = state.items.length;
            }
        },

        removeFromWishList: (state, action: PayloadAction<string>) => {
            state.items = state.items.filter(
                (item) => item.id !== action.payload
            );
            state.itemsCount = state.items.length;
        },

        clearWishList: (state) => {
            state.items = [];
            state.itemsCount = 0;
        },
    },
});

export const {
    addToWishList,
    removeFromWishList,
    clearWishList,
} = wishListSlice.actions;

export default wishListSlice.reducer;
