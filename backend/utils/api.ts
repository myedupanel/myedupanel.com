// backend/utils/api.ts
import axios from 'axios';

const api = axios.create({
  // 'your-app-name' च्या जागी तुमची Render ची खरी लिंक टाका
  baseURL: 'https://myedupanel-com-7l8i.onrender.com', 
  timeout: 20000,
});

export default api;
