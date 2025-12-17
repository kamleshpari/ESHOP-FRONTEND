import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";
import { toggleAIModal } from "./popupSlice";


//fetch all products with filters
export const fetchAllProducts = createAsyncThunk(
  "product/fetchAll",
  async ({
    availability="",
    price="0-10000",
    category="",
    ratings="",
    search="",
    page=1,
  }, thunkAPI) => {

    try {
      const params=new URLSearchParams();
      if(availability) params.append("availability",availability);
      if(price) params.append("price",price);
      if(category) params.append("category",category);
      if(ratings) params.append("ratings",ratings);
      if(search) params.append("search",search);
      if(page) params.append("page",page);
     // console.log("Fetching products ->", `/products?${params.toString()}`);
      const response = await axiosInstance.get(`/product?${params.toString()}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response.data.message
      );
    }
  }
);
//fetch single product details
export const fetchProductDetails = createAsyncThunk(
  "product/singleProduct",
  async (id , thunkAPI) => {
    try {
      const res=await axiosInstance.get(`/product/singleProduct/${id}`)
      return res.data.product;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to fetch product details"
      );
    }
  }
);
 //post review
export const postReview = createAsyncThunk(
  "product/post-new/review",
  async ({productId,review}, thunkAPI) => {
    try {
      const res=await axiosInstance.put(`/product/post-new/review/${productId}`,review);
      toast.success(res.data.message || "Review posted successfully");
      return res.data.review;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to post review");
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to post review"
      );
    }
  }
);

//delete review
export const deleteReview = createAsyncThunk(
  "product/delete/review",
  async ({productId,reviewId}, thunkAPI) => {
    try {
      const res=await axiosInstance.delete(`/product/delete/review/${productId}`);
      toast.success(res.data.message || "Review deleted successfully");
      return reviewId;
    } catch (error) {
      toast.error(error.response.data.message || "Failed to delete review");
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to delete review"
      );
    }
  }
);

export const fetchProductWithAI = createAsyncThunk(
  "product/ai-search",
  async (userPrompt, thunkAPI) => {
    try {
      const res=await axiosInstance.post(`/product/ai-search?prompt=`,userPrompt);
      thunkAPI.dispatch(toggleAIModal())
      return res.data;
    } catch (error) {
      toast.error(error.response.data.message );
      return thunkAPI.rejectWithValue(
        error.response.data.message || "Failed to fetch AI Filtered product details"
      );
    }
  }
);


const productSlice = createSlice({
  name: "product",
  initialState: {
    loading: false,
    products: [],
    productDetails: {},
    totalProducts: 0,
    topRatedProducts: [],
    newProducts: [],
    aiSearching: false,
    isReviewDeleting: false,
    isPostingReview: false,
    productReviews: [],
  },
  extraReducers: (builder) => {
    builder
    .addCase(fetchAllProducts.pending, (state) => {
      state.loading = true;
    })
    .addCase(fetchAllProducts.fulfilled, (state, action) => {
      state.loading = false;
      state.products = action.payload.products;
      state.newProducts = action.payload.newProducts;
      state.topRatedProducts = action.payload.topRatedProducts;
      state.totalProducts = action.payload.totalProducts;
    })
    .addCase(fetchAllProducts.rejected, (state) => {
      state.loading = false;
     // toast.error(action.payload || "Failed to fetch products");
    })


    .addCase(fetchProductDetails.pending, (state) => {
      state.loading = true;
    })
    .addCase(fetchProductDetails.fulfilled, (state, action) => {
      state.loading = false;
      state.productDetails = action.payload;
      state.productDetails = action.payload.reviews;
    })
    .addCase(fetchProductDetails.rejected, (state) => {
      state.loading = false;
     // toast.error(action.payload || "Failed to fetch products");
    })
    .addCase(postReview.pending, (state) => {
      state.isPostingReview = true;
    })
    .addCase(postReview.fulfilled, (state, action) => {
      state.isPostingReview = false;
      state.productReviews=[action.payload, ...state.productReviews];
    })
    .addCase(postReview.rejected, (state) => {
      state.isPostingReview = false;
    })
    .addCase(deleteReview.pending, (state) => {
      state.isReviewDeleting = true;
    })
    .addCase(deleteReview.fulfilled, (state, action) => {
      state.isReviewDeleting = false;
      state.productReviews=state.productReviews.filter(
        (review)=>review.review._id !== action.payload
      );
    })
    .addCase(deleteReview.rejected, (state) => {
      state.isReviewDeleting = false;
    })
    .addCase(fetchProductWithAI.pending, (state) => {
      state.aiSearching = true;
    })
    .addCase(fetchProductWithAI.fulfilled, (state, action) => {
      state.aiSearching = false;
      state.products = action.payload.products;
      state.totalProducts = action.payload.Products.length;
    })
    .addCase(fetchProductWithAI.rejected, (state) => {
      state.aiSearching = false;
    });
  },
});

export default productSlice.reducer;



/*
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import { axiosInstance } from "../../lib/axios";
import { toast } from "react-toastify";
import { toggleAIModal } from "./popupSlice";

//fetch all products with filters
export const fetchAllProducts = createAsyncThunk(
  "product/fetchAll",
  async ({
    availability = "",
    price = "0-10000",
    category = "",
    ratings = "",
    search = "",
    page = 1,
  }, thunkAPI) => {
    try {
      // Validate price format (must be "min-max", both non-negative)
      let safePrice = "0-10000";
      if (price && String(price).includes("-")) {
        const [min, max] = String(price).split("-").map(Number);
        if (!isNaN(min) && !isNaN(max) && min >= 0 && max > 0) {
          safePrice = `${min}-${max}`;
        }
      }

      const params = new URLSearchParams();
      if (availability) params.append("availability", availability);
      params.append("price", safePrice);
      if (category) params.append("category", category);
      if (ratings) params.append("ratings", ratings);
      if (search) params.append("search", search);
      if (page) params.append("page", page);
      
      console.log("Fetching products ->", `/products?${params.toString()}`);
      const response = await axiosInstance.get(`/products?${params.toString()}`);
      return response.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || error.message
      );
    }
  }
);

//fetch single product details
export const fetchProductDetails = createAsyncThunk(
  "product/singleProduct",
  async (id, thunkAPI) => {
    try {
      const res = await axiosInstance.get(`/products/singleProduct/${id}`);
      return res.data.product;
    } catch (error) {
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to fetch product details"
      );
    }
  }
);

//post review
export const postReview = createAsyncThunk(
  "product/post-new/review",
  async ({ productId, review }, thunkAPI) => {
    try {
      const res = await axiosInstance.put(
        `/products/post-new/review/${productId}`,
        review
      );
      toast.success(res.data.message || "Review posted successfully");
      return res.data.review;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to post review");
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to post review"
      );
    }
  }
);

//delete review
export const deleteReview = createAsyncThunk(
  "product/delete/review",
  async ({ productId, reviewId }, thunkAPI) => {
    try {
      const res = await axiosInstance.delete(
        `/products/delete/review/${productId}`
      );
      toast.success(res.data.message || "Review deleted successfully");
      return reviewId;
    } catch (error) {
      toast.error(error.response?.data?.message || "Failed to delete review");
      return thunkAPI.rejectWithValue(
        error.response?.data?.message || "Failed to delete review"
      );
    }
  }
);

//fetch products with AI
export const fetchProductWithAI = createAsyncThunk(
  "product/ai-search",
  async (userPrompt, thunkAPI) => {
    try {
      const res = await axiosInstance.post(`/products/ai-search`, {
        prompt: userPrompt,
      });
      thunkAPI.dispatch(toggleAIModal());
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || "AI search failed");
      return thunkAPI.rejectWithValue(
        error.response?.data?.message ||
          "Failed to fetch AI Filtered product details"
      );
    }
  }
);

const productSlice = createSlice({
  name: "product",
  initialState: {
    loading: false,
    products: [],
    productDetails: {},
    totalProducts: 0,
    topRatedProducts: [],
    newProducts: [],
    aiSearching: false,
    isReviewDeleting: false,
    isPostingReview: false,
    productReviews: [],
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.products = action.payload.products;
        state.newProducts = action.payload.newProducts;
        state.topRatedProducts = action.payload.topRatedProducts;
        state.totalProducts = action.payload.totalProducts;
      })
      .addCase(fetchAllProducts.rejected, (state) => {
        state.loading = false;
      })

      .addCase(fetchProductDetails.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProductDetails.fulfilled, (state, action) => {
        state.loading = false;
        state.productDetails = action.payload;
        state.productReviews = action.payload.reviews || [];
      })
      .addCase(fetchProductDetails.rejected, (state) => {
        state.loading = false;
      })

      .addCase(postReview.pending, (state) => {
        state.isPostingReview = true;
      })
      .addCase(postReview.fulfilled, (state, action) => {
        state.isPostingReview = false;
        state.productReviews = [action.payload, ...state.productReviews];
      })
      .addCase(postReview.rejected, (state) => {
        state.isPostingReview = false;
      })

      .addCase(deleteReview.pending, (state) => {
        state.isReviewDeleting = true;
      })
      .addCase(deleteReview.fulfilled, (state, action) => {
        state.isReviewDeleting = false;
        state.productReviews = state.productReviews.filter(
          (review) => review.review._id !== action.payload
        );
      })
      .addCase(deleteReview.rejected, (state) => {
        state.isReviewDeleting = false;
      })

      .addCase(fetchProductWithAI.pending, (state) => {
        state.aiSearching = true;
      })
      .addCase(fetchProductWithAI.fulfilled, (state, action) => {
        state.aiSearching = false;
        state.products = action.payload.products || [];
        state.totalProducts = (action.payload.products || []).length;
      })
      .addCase(fetchProductWithAI.rejected, (state) => {
        state.aiSearching = false;
      });
  },
});

export default productSlice.reducer;
*/