import AsyncStorage from "@react-native-async-storage/async-storage";
import { Hadith, Language } from "../types";

const API_KEY = "$2y$10$Aa33FmtqODXjVQX4p9DLeQOvhngumtMyok9CQGjrW9moRH6V2Oca";
const BASE_URL = "https://hadithapi.com/api";
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

interface HadithApiResponse {
  hadiths: {
    data: Array<{
      id: number;
      hadithEnglish: string;
      hadithArabic: string;
      hadithUrdu: string;
      book: {
        bookName: string;
      };
      chapter: {
        chapterEnglish: string;
        chapterArabic: string;
        chapterUrdu: string;
      };
      status: string;
    }>;
  };
}

const getCacheKey = (endpoint: string): string => {
  return `hadith_cache_${endpoint}`;
};

const getCachedData = async (key: string): Promise<any | null> => {
  try {
    const cached = await AsyncStorage.getItem(key);
    if (cached) {
      const { data, timestamp } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION) {
        return data;
      }
    }
    return null;
  } catch (error) {
    console.log("Error reading cache:", error);
    return null;
  }
};

const setCachedData = async (key: string, data: any): Promise<void> => {
  try {
    const cacheData = {
      data,
      timestamp: Date.now(),
    };
    await AsyncStorage.setItem(key, JSON.stringify(cacheData));
  } catch (error) {
    console.log("Error setting cache:", error);
  }
};

const fetchFromApi = async (endpoint: string): Promise<any> => {
  const apiUrl = `${BASE_URL}/${endpoint}?apiKey=${API_KEY}`;

  try {
    const response = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.log("API fetch error:", error);
    throw error;
  }
};

const transformApiDataToHadith = (apiData: any, language: Language): Hadith => {
  const getText = () => {
    switch (language) {
      case "ar":
        return apiData.hadithArabic || apiData.hadithEnglish;
      case "ur":
        return apiData.hadithUrdu || apiData.hadithEnglish;
      default:
        return apiData.hadithEnglish;
    }
  };

  const getReference = () => {
    const bookName = apiData.book?.bookName || "Unknown";
    const chapterName =
      language === "ar"
        ? apiData.chapter?.chapterArabic
        : language === "ur"
        ? apiData.chapter?.chapterUrdu
        : apiData.chapter?.chapterEnglish;

    return chapterName ? `${bookName} - ${chapterName}` : bookName;
  };

  return {
    id: apiData.id.toString(),
    text: getText(),
    reference: getReference(),
    language,
    date: new Date().toISOString().split("T")[0],
  };
};

export const getTodaysHadith = async (
  language: Language = "en"
): Promise<Hadith | null> => {
  const cacheKey = getCacheKey(`todays_hadith_${language}`);

  try {
    // Check cache first
    const cachedHadith = await getCachedData(cacheKey);
    if (cachedHadith) {
      return cachedHadith;
    }

    // Fetch random hadith since API doesn't have date-specific endpoint
    const hadith = await getRandomHadith(language);

    if (hadith) {
      await setCachedData(cacheKey, hadith);
    }

    return hadith;
  } catch (error) {
    console.log("Error fetching today's hadith:", error);
    return null;
  }
};

export const getRandomHadith = async (
  language: Language = "en"
): Promise<Hadith | null> => {
  try {
    // Generate random page number (1-100 for better variety)
    const randomPage = Math.floor(Math.random() * 100) + 1;
    const response: HadithApiResponse = await fetchFromApi(
      `hadiths?page=${randomPage}&limit=1`
    );

    if (response?.hadiths?.data && response.hadiths.data.length > 0) {
      const randomHadith = response.hadiths.data[0];
      return transformApiDataToHadith(randomHadith, language);
    }

    return null;
  } catch (error) {
    console.log("Error fetching random hadith:", error);
    // Return fallback hadith if API fails
    return getFallbackHadith(language);
  }
};

export const searchHadiths = async (
  query: string,
  language: Language = "en"
): Promise<Hadith[]> => {
  const cacheKey = getCacheKey(`search_${query}_${language}`);

  try {
    // Check cache first
    const cachedResults = await getCachedData(cacheKey);
    if (cachedResults) {
      return cachedResults;
    }

    const response: HadithApiResponse = await fetchFromApi(
      `hadiths?search=${encodeURIComponent(query)}&limit=10`
    );

    if (response?.hadiths?.data) {
      const hadiths = response.hadiths.data
        .filter((h) => h.status === "Sahih") // Only authentic hadiths
        .map((h) => transformApiDataToHadith(h, language));

      await setCachedData(cacheKey, hadiths);
      return hadiths;
    }

    return [];
  } catch (error) {
    console.log("Error searching hadiths:", error);
    return [];
  }
};

export const getHadithsByBook = async (
  bookName: string,
  language: Language = "en"
): Promise<Hadith[]> => {
  try {
    const response: HadithApiResponse = await fetchFromApi(
      `hadiths?book=${encodeURIComponent(bookName)}&limit=20`
    );

    if (response?.hadiths?.data) {
      return response.hadiths.data
        .filter((h) => h.status === "Sahih")
        .map((h) => transformApiDataToHadith(h, language));
    }

    return [];
  } catch (error) {
    console.log("Error fetching hadiths by book:", error);
    return [];
  }
};

const getFallbackHadith = (language: Language): Hadith => {
  const fallbackHadiths = {
    en: {
      text: "The believer is not one who eats his fill while his neighbor goes hungry.",
      reference: "Al-Adab Al-Mufrad - Bukhari",
    },
    ar: {
      text: "ليس المؤمن الذي يشبع وجاره جائع",
      reference: "الأدب المفرد - البخاري",
    },
    ur: {
      text: "وہ مومن نہیں جو پیٹ بھر کر کھائے اور اس کا پڑوسی بھوکا رہے",
      reference: "الأدب المفرد - بخاری",
    },
  };

  const fallback = fallbackHadiths[language] || fallbackHadiths.en;

  return {
    id: "fallback",
    text: fallback.text,
    reference: fallback.reference,
    language,
    date: new Date().toISOString().split("T")[0],
  };
};

export const clearHadithCache = async (): Promise<void> => {
  try {
    const keys = await AsyncStorage.getAllKeys();
    const hadithKeys = keys.filter((key: string) => key.startsWith("hadith_cache_"));
    await AsyncStorage.multiRemove(hadithKeys);
  } catch (error) {
    console.log("Error clearing hadith cache:", error);
  }
};
