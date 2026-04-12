const express = require('express');
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const router = express.Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;

  try {
    // युजर ईमेलने शोधा
    const user = await prisma.user.findUnique({
      where: { email: email }
    });

    if (!user) {
      return res.status(401).json({ error: "युजर सापडला नाही!" });
    }

    // पासवर्ड चेक करा (जर प्लेन टेक्स्ट असेल तर, अन्यथा bcrypt वापरा)
    if (user.password !== password) {
      return res.status(401).json({ error: "चुकीचा पासवर्ड!" });
    }

    // लॉगिन यशस्वी
    res.json({ message: "लॉगिन यशस्वी!", user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "सर्व्हरमध्ये त्रुटी आली आहे." });
  }
});
