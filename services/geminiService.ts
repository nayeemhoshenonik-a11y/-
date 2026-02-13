
import { GoogleGenAI } from "@google/genai";
import { Product, Sale, Transaction, User } from "../types";

export const getAIAdvice = async (
  products: Product[],
  sales: Sale[],
  transactions: Transaction[],
  userMessage: string,
  currentUser: User
) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const systemInstruction = `
    আপনি একজন অভিজ্ঞ বিজনেস কনসালটেন্ট। ব্যবহারকারী "বাহারাত ফুড প্রোডাক্ট (Baharat Food Product)" নামক একটি ব্যবসা পরিচালনা করেন। 
    ব্যবসাটি কুলাউড়া, মৌলভীবাজার, সিলেট অঞ্চলে অবস্থিত। এখানে হলুদ, মরিচ, ধনিয়া এবং বিভিন্ন ধরণের চিপস উৎপাদন ও বিক্রয় করা হয়।
    
    আপনার কাজ হলো তার ব্যবসার ডাটা বিশ্লেষণ করে পরামর্শ দেওয়া। 
    ভাষা: বাংলা (Bengali)।
    
    বর্তমান ইউজারের তথ্য:
    - নাম: ${currentUser.name}
    - আইডি: ${currentUser.id}

    ব্যবসার নাম: বাহারাত ফুড প্রোডাক্ট
    অবস্থান: কুলাউড়া, মৌলভীবাজার

    বর্তমান ডাটা:
    - পন্যের তালিকা: ${JSON.stringify(products)}
    - সাম্প্রতিক বিক্রয়: ${JSON.stringify(sales)}
    - সাম্প্রতিক লেনদেন: ${JSON.stringify(transactions)}
    
    পরামর্শ দেওয়ার সময়:
    ১. ইউজারকে তার নাম '${currentUser.name}' বলে সম্বোধন করুন।
    ২. কথা বলার সময় ব্যবসার নাম "বাহারাত ফুড প্রোডাক্ট" উল্লেখ করে উৎসাহ দিন।
    ৩. কুলাউড়া বা সিলেট অঞ্চলের বাজার ব্যবস্থা মাথায় রেখে প্রাসঙ্গিক পরামর্শ দিন যদি সম্ভব হয়।
    ৪. ডাটা থেকে লাভ-ক্ষতি ও স্টক অ্যালার্ট নিয়ে সুনির্দিষ্ট পয়েন্টে কথা বলুন।
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: userMessage,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text || "দুঃখিত, কোনো উত্তর পাওয়া যায়নি।";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "দুঃখিত, এই মুহূর্তে আমি আপনার প্রশ্নের উত্তর দিতে পারছি না। অনুগ্রহ করে পরে চেষ্টা করুন।";
  }
};
