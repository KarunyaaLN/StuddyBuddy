import { addDoc, collection, serverTimestamp, query, where, getDocs, updateDoc, doc, arrayUnion } from 'firebase/firestore';
import { db } from '../firebase';

// Generate random 6-char invite code
function generateAccessCode() {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
}

export async function createGroup(name, creatorId) {
  const accessCode = generateAccessCode();
  const ref = await addDoc(collection(db, 'groups'), {
    name,
    accessCode,
    members: [creatorId],
    createdBy: creatorId,
    createdAt: serverTimestamp()
  });
  return { id: ref.id, accessCode };
}

export async function joinGroupByCode(code, userId) {
  const q = query(collection(db, 'groups'), where('accessCode', '==', code));
  const snap = await getDocs(q);
  if (snap.empty) throw new Error('Group not found');

  const groupDoc = snap.docs[0];
  const groupRef = doc(db, 'groups', groupDoc.id);

  await updateDoc(groupRef, { members: arrayUnion(userId) });

  return groupDoc.id;
}
