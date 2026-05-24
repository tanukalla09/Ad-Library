import axios from "axios";

const BASE_URL = "https://ad-library.onrender.com";

export const searchAds = async (query, filters, after = null) => {
  const params = {
    query,
    country: filters.country || "IN",
    limit: 25,
  };
  if (filters.platform) params.platform = filters.platform;
  if (filters.startDate) params.startDate = filters.startDate;
  if (filters.endDate) params.endDate = filters.endDate;
  if (after) params.after = after; // send cursor for pagination

  const res = await axios.get(`${BASE_URL}/api/search-ads`, { params });
  return res.data;
};