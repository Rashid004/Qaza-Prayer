import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  Timestamp 
} from 'firebase/firestore';
import { db } from '../firebaseConfig';
import { QazaPrayer, PrayerName, PrayerType } from '../types';

const COLLECTION_NAME = 'qazaPrayers';

export const addQazaPrayer = async (
  userId: string, 
  prayerName: PrayerName, 
  type: PrayerType, 
  dateMissed: string
): Promise<QazaPrayer> => {
  try {
    const prayerData = {
      userId,
      prayerName,
      type,
      dateMissed,
      completed: false,
      createdAt: Timestamp.now()
    };

    const docRef = await addDoc(collection(db, COLLECTION_NAME), prayerData);
    
    return {
      id: docRef.id,
      ...prayerData,
      createdAt: prayerData.createdAt.toDate()
    } as QazaPrayer;
  } catch (error) {
    console.log('Error adding Qaza prayer:', error);
    throw error;
  }
};

export const getUserPrayers = async (userId: string): Promise<QazaPrayer[]> => {
  try {
    const q = query(
      collection(db, COLLECTION_NAME), 
      where('userId', '==', userId),
      orderBy('createdAt', 'desc')
    );
    
    const querySnapshot = await getDocs(q);
    const prayers: QazaPrayer[] = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      prayers.push({
        id: doc.id,
        userId: data.userId,
        prayerName: data.prayerName,
        type: data.type,
        dateMissed: data.dateMissed,
        completed: data.completed,
        dateCompleted: data.dateCompleted,
        createdAt: data.createdAt.toDate()
      });
    });
    
    return prayers;
  } catch (error) {
    console.log('Error fetching user prayers:', error);
    throw error;
  }
};

export const markPrayerCompleted = async (prayerId: string): Promise<void> => {
  try {
    const prayerRef = doc(db, COLLECTION_NAME, prayerId);
    await updateDoc(prayerRef, {
      completed: true,
      dateCompleted: new Date().toISOString()
    });
  } catch (error) {
    console.log('Error marking prayer as completed:', error);
    throw error;
  }
};

export const markPrayerIncomplete = async (prayerId: string): Promise<void> => {
  try {
    const prayerRef = doc(db, COLLECTION_NAME, prayerId);
    await updateDoc(prayerRef, {
      completed: false,
      dateCompleted: null
    });
  } catch (error) {
    console.log('Error marking prayer as incomplete:', error);
    throw error;
  }
};

export const deletePrayer = async (prayerId: string): Promise<void> => {
  try {
    const prayerRef = doc(db, COLLECTION_NAME, prayerId);
    await deleteDoc(prayerRef);
  } catch (error) {
    console.log('Error deleting prayer:', error);
    throw error;
  }
};