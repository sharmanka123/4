import fs from 'fs';
import path from 'path';
import { Task, UserData } from './types.js';

const STORAGE_DIR = './data';
const STORAGE_FILE = path.join(STORAGE_DIR, 'tasks.json');

interface StorageData {
  [userId: string]: UserData;
}

function ensureDirectoryExistence() {
  if (!fs.existsSync(STORAGE_DIR)) {
    fs.mkdirSync(STORAGE_DIR);
  }
  if (!fs.existsSync(STORAGE_FILE)) {
    fs.writeFileSync(STORAGE_FILE, JSON.stringify({}));
  }
}

export function loadUserData(userId: number): UserData {
  ensureDirectoryExistence();
  const data: StorageData = JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf-8'));
  return data[userId.toString()] || { tasks: [], filter: 'all' };
}

export function saveUserData(userId: number, userData: UserData) {
  ensureDirectoryExistence();
  const data: StorageData = JSON.parse(fs.readFileSync(STORAGE_FILE, 'utf-8'));
  data[userId.toString()] = userData;
  fs.writeFileSync(STORAGE_FILE, JSON.stringify(data, null, 2));
}
