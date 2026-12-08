import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "./api/baseApi";
export const makeStore = () => configureStore({reducer:{[baseApi.reducerPath]:baseApi.reducer},middleware:g=>g().concat(baseApi.middleware)});
export type AppStore=ReturnType<typeof makeStore>;
export type RootState=ReturnType<AppStore["getState"]>;
export type AppDispatch=AppStore["dispatch"];
