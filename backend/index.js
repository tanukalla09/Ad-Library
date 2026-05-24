const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const axios = require('axios');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/search-ads', async (req, res) => {
  const {
    query,
    country = 'ALL',
    platform,
    startDate,
    endDate,
    after
  } = req.query;

  if (!query) return res.status(400).json({ error: 'Search query is required' });

  try {
    const params = {
      search_terms: query,
      ad_reached_countries: country === 'ALL' ? ['ALL'] : country.split(','),   // plain string always — "IN" or "IN,US,GB"
      ad_active_status: 'ALL',
      access_token: process.env.FB_ACCESS_TOKEN,
      fields: 'id,ad_creation_time,ad_creative_bodies,ad_creative_link_titles,ad_snapshot_url,page_name,publisher_platforms,ad_delivery_stop_time',
      limit: 25
    };

    if (platform)  params.publisher_platforms = platform;
    if (startDate) params.ad_delivery_date_min = startDate;
    if (endDate)   params.ad_delivery_date_max = endDate;
    if (after)     params.after = after;

    const response = await axios.get(
      'https://graph.facebook.com/v19.0/ads_archive',
      { params }
    );

    res.json(response.data);

  } catch (error) {
    console.error('Facebook API error:', error.response?.data || error.message);
    res.status(500).json({
      error: 'Failed to fetch ads',
      details: error.response?.data || error.message
    });
  }
});

app.get('/', (req, res) => {
  res.json({ status: 'Ad Library API server is running' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});