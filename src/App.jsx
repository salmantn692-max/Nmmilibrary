import { useState, useEffect, useMemo, useRef } from "react";
import {
  LayoutDashboard, Library, AlertTriangle, Search, Plus, Check, Clock,
  BookMarked, RotateCcw, UserPlus, MoreVertical, X, Layers, Pencil,
  ChevronRight, Lock, Camera, LogOut, Printer, Trash2, Bookmark,
  MessageCircle, CreditCard, Download, Award, GraduationCap, QrCode,
  Settings, Save, Palette, FileDown, BookOpen, Heart, Share2, Sparkles,
  Filter, ChevronUp, ChevronDown, TrendingUp, Eye, LayoutGrid, ArrowUpDown, Mic, Menu, Home
} from "lucide-react";
import { BrowserMultiFormatReader } from "@zxing/library";
import QRCode from "qrcode";
import html2canvas from "html2canvas";
import { auth, db } from "./firebaseClient";
import {
  onAuthStateChanged, signInWithEmailAndPassword, signOut, updatePassword,
} from "firebase/auth";
import {
  collection, doc, onSnapshot, setDoc, updateDoc, addDoc,
  query, where, getDocs, getDoc, deleteDoc, writeBatch, limit, increment
} from "firebase/firestore";

const DEFAULT_CLASSES = ["CLASS-1", "CLASS-2", "CLASS-3", "CLASS-4", "CLASS-5", "CLASS-6"];
const DEFAULT_CATEGORIES = [
  "Shihab Thangal Family", "Women in Islamic History", "Mathematics",
  "Spirituality & Philosophy", "Human Rights & Society", "General Literature",
];
const UNCATEGORIZED = "Uncategorized";
// NMMIL logo (circular PNG, 144px) used in the student catalogue header
const NMMIL_LOGO = "data:image/png;base64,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";
const BOOK_QR_PREFIX = "BOOK:";
const SETTINGS_DEFAULTS = {
  libraryName: "NMMI ISLAMIC LIBRARY",
  librarySubtitle: "Nandiyil Muhammed Musliyar Memorial Islamic Library",
  librarianName: "",
  phone: "",
  email: "",
  defaultLoanDays: 14,
  maxBooksPerStudent: 3,
  finePerDay: 0,
  graceDays: 0,
  reminderDaysBefore: 2,
  darkMode: false,
};

function bookQrValue(code) { return BOOK_QR_PREFIX + stripSpaces(code); }
function parseBookQrValue(text) {
  const raw = (text || "").trim();
  if (raw.toUpperCase().startsWith(BOOK_QR_PREFIX)) return stripSpaces(raw.slice(BOOK_QR_PREFIX.length));
  return stripSpaces(raw);
}
function inferCategoryFromCode(code) {
  if (/^SH\d/i.test(code)) return "Shihab Thangal Family";
  if (/^HW\d/i.test(code)) return "Women in Islamic History";
  if (/^SM\d/i.test(code)) return "Mathematics";
  if (/^SPY\d/i.test(code)) return "Spirituality & Philosophy";
  if (/^SHR\d/i.test(code)) return "Human Rights & Society";
  if (/^B\d/i.test(code)) return "General Literature";
  return "";
}
function normCode(s) { return (s || "").replace(/\s+/g, "").toLowerCase(); }
function stripSpaces(s) { return (s || "").replace(/\s+/g, ""); }
// Firestore document ids can't contain "/" and can't be "." or ".."
function sanitizeBookCode(raw) {
  let c = stripSpaces(raw).replace(/\//g, "-");
  if (c === "." || c === "..") c = "";
  return c.slice(0, 200);
}
function firebaseErrorText(err) {
  const c = (err && err.code) || "";
  if (c.includes("permission-denied")) return "Permission denied \u2014 please log in again as admin (or check Firestore rules).";
  if (c.includes("resource-exhausted")) return "Firebase daily quota is used up. Try again after midnight (Pacific time) or enable billing.";
  if (c.includes("unavailable") || c.includes("network")) return "No internet / Firebase unreachable. Check connection and retry.";
  return (err && err.message) ? err.message : "Unknown error";
}
function resizeImageToDataURL(file, maxSize = 160, quality = 0.72) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        if (width > height) { if (width > maxSize) { height = Math.round(height * (maxSize / width)); width = maxSize; } }
        else if (height > maxSize) { width = Math.round(width * (maxSize / height)); height = maxSize; }
        const canvas = document.createElement("canvas");
        canvas.width = width; canvas.height = height;
        canvas.getContext("2d").drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Couldn't read that image"));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Couldn't read that file"));
    reader.readAsDataURL(file);
  });
}
function waLink(phone, message) {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.length === 10) digits = "91" + digits;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }
function todayISO() { return new Date().toISOString().slice(0, 10); }
function addDays(dateStr, days) {
  const d = new Date(dateStr + "T00:00:00"); d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}
function formatDate(dateStr) {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });
}
function formatMonthLabel(ym) {
  if (!ym) return "";
  const [y, m] = ym.split("-").map(Number);
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}
function daysBetween(a, b) {
  return Math.round((new Date(b + "T00:00:00") - new Date(a + "T00:00:00")) / (1000 * 60 * 60 * 24));
}

let _audioCtx = null;
function getAudioCtx() {
  try {
    if (!_audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      _audioCtx = new AC();
    }
    if (_audioCtx.state === "suspended") _audioCtx.resume().catch(() => {});
    return _audioCtx;
  } catch { return null; }
}
function playTone(freq, dur, type, vol, delay) {
  const ctx = getAudioCtx(); if (!ctx) return;
  try {
    const osc = ctx.createOscillator(), gain = ctx.createGain();
    osc.type = type || "sine"; osc.frequency.value = freq;
    osc.connect(gain); gain.connect(ctx.destination);
    const start = ctx.currentTime + (delay || 0) / 1000;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(vol || 0.2, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + dur / 1000);
    osc.start(start); osc.stop(start + dur / 1000 + 0.03);
  } catch {}
}
function playScanSound(kind) {
  if (kind === "success") { playTone(1047, 90, "sine", 0.22, 0); playTone(1568, 140, "sine", 0.2, 70); }
  else if (kind === "returnSuccess") { playTone(784, 100, "sine", 0.2, 0); playTone(523, 150, "sine", 0.18, 90); }
  else if (kind === "error") playTone(220, 170, "square", 0.16, 0);
  else if (kind === "warning") { playTone(440, 90, "triangle", 0.2, 0); playTone(440, 90, "triangle", 0.2, 140); }
}

const SEED_BOOKS = [
  { title: "Gitanjali", author: "Rabindranath Tagore", code: "B001" },
  { title: "The Discovery of India", author: "Jawaharlal Nehru", code: "B002" },
  { title: "An Autobiography / The Story of My Experiments with Truth", author: "Mahatma Gandhi", code: "B003" },
  { title: "Godaan", author: "Munshi Premchand", code: "B004" },
  { title: "Aarogya Niketan", author: "Tarashankar Bandopadhyay", code: "B005" },
  { title: "Rashmirathi", author: "Ramdhari Singh Dinkar", code: "B006" },
  { title: "Anandamath", author: "Bankim Chandra Chatterjee", code: "B007" },
  { title: "The Guide", author: "R.K. Narayan", code: "B008" },
  { title: "Midnight's Children", author: "Salman Rushdie", code: "B009" },
  { title: "The God of Small Things", author: "Arundhati Roy", code: "B010" },
  { title: "A Fine Balance", author: "Rohinton Mistry", code: "B011" },
  { title: "The White Tiger", author: "Aravind Adiga", code: "B012" },
  { title: "Train to Pakistan", author: "Khushwant Singh", code: "B013" },
  { title: "The Great Indian Novel", author: "Shashi Tharoor", code: "B014" },
  { title: "India 2020", author: "A.P.J. Abdul Kalam", code: "B015" },
  { title: "Pather Panchali", author: "Bibhutibhushan Bandopadhyay", code: "B016" },
  { title: "Devdas", author: "Sarat Chandra Chattopadhyay", code: "B017" },
  { title: "Chemmeen", author: "Thakazhi Sivasankara Pillai", code: "B018" },
  { title: "Randamoozham", author: "M.T. Vasudevan Nair", code: "B019" },
  { title: "Khasakkinte Ithihasam", author: "O.V. Vijayan", code: "B020" },
  { title: "Aadujeevitham", author: "Benyamin", code: "B021" },
  { title: "Mrichchakatika", author: "Shudraka", code: "B022" },
  { title: "Meghaduta", author: "Kalidasa", code: "B023" },
  { title: "Arthashastra", author: "Kautilya (Chanakya)", code: "B024" },
  { title: "The Palace of Illusions", author: "Chitra Banerjee Divakaruni", code: "B025" },
].map((b) => ({ id: uid(), totalCopies: 1, availableCopies: 1, ...b }));

const NMMI_SEED_BOOKS = [
  { code: "SH1", title: "വംശം ദേശം സന്ദേശം", author: "സയ്യിദ് ഹൈദരലി ശിഹാബ് തങ്ങൾ" },
  { code: "SH2", title: "മമ്പുറം തങ്ങൾ", author: "മോയിൻ ഹുദവി മലയമ്മ" },
  { code: "SH3", title: "കൊന്നാര് സയ്യിദ് മുഹമ്മദ് കോയ തങ്ങൾ", author: "മുജീബ് തങ്ങൾക്ക് കൊന്നാര്" },
  { code: "SH4", title: "സയ്യിദ് അബ്ദുറഹ്മാൻ ബാഫഖി തങ്ങൾ", author: "എംസി വടകര" },
  { code: "SH5", title: "പി എം എസ് എ പൂക്കോയ തങ്ങൾ", author: "മുജീബ് തങ്ങൾ കൊന്നാര്" },
  { code: "SH6", title: "കനിവിന്റെ സുൽത്താൻ", author: "മാലിക്ക് മഖ്ബൂൽ" },
  { code: "SH7", title: "കർമ്മവീഥിയിൽ കാൽ നൂറ്റാണ്ട്", author: "സയ്യിദ് മുഹമ്മദലി ശിഹാബ് തങ്ങൾ" },
  { code: "SH8", title: "പാണക്കാട്ടെ പച്ചത്തുരുത്ത്", author: "എം എ കരീം" },
  { code: "SH9", title: "ശിഹാബ് തങ്ങൾ മധ്യമങ്ങളിലൂടെ", author: "അഹ്മദ് ദാരിമി" },
  { code: "SH10", title: "മമ്പുറം സയ്യിദ് ഫസൽ പൂക്കോയ തങ്ങൾ", author: "കെ കെ എൻ കുറിപ്പ്" },
  { code: "SH11", title: "മമ്പുറം തങ്ങൾ കറാമത്തുകൾ", author: "സയ്യിദ് സ്വലാഹുദ്ദീൻ ബുഖാരി" },
  { code: "SH12", title: "കേരളത്തിന്റെ സ്നേഹ തേജസ്", author: "കെ പി കുഞ്ഞി മൂസ" },
  { code: "SH13", title: "നബിയും നബി കുടുംബവും", author: "അലി അസ്കർ ബാഖവി" },
  { code: "SH14", title: "കനിവിന്റെ സുൽത്താൻ", author: "കെ പി കുഞ്ഞി മൂസ" },
  { code: "SH15", title: "സയ്യിദ് അബ്ദുറഹ്മാൻ ബാഖഫി തങ്ങൾ", author: "എം സി ഇബ്രാഹിം" },
  { code: "SH16", title: "കൊന്നാര് കറാമത്ത് ചരിത്രം", author: "മുജീബ് തങ്ങൾ കൊന്നാര്" },
  { code: "SH17", title: "സെയ്ദ് ഉമറാലി ശിഹാബ് തങ്ങൾ", author: "സയ്യിദ് ഉമറലി ശിഹാബ് തങ്ങൾ" },
  { code: "SH18", title: "തങ്ങളുപ്പാപ്പ", author: "സിപി ബാസിത് ഹുദവി തിരൂർ" },
  { code: "SH19", title: "കാലം സമൂഹം", author: "സയ്യിദ് ഹൈദരലി ശിഹാബ് തങ്ങൾ" },
  { code: "SH20", title: "നബവി സുഗന്ധം ബാഅലവീ വസന്തം", author: "സയ്യിദ് ഹാഷിം ബാഅലവീ തങ്ങൾ" },
  { code: "HW1", title: "101 സ്വഹാബി വനിതകൾ", author: "മുജീബ് റഹ്മാൻ കക്കാട്" },
  { code: "HW2", title: "മാതൃരത്നങ്ങൾ", author: "ഇബിനു മൂസ പള്ളിക്കര" },
  { code: "HW3", title: "പ്രഥമ വനിത ഖദീജ", author: "കൊടുവള്ളി അബ്ദുൽ ഖാദർ" },
  { code: "HW4", title: "ഖദീജ ബീവി", author: "അഹ്മദ് ഫൈസി" },
  { code: "HW5", title: "ഉമ്മയും മകളും", author: "മൊയ്തീൻകുട്ടി ഫൈസി" },
  { code: "HW6", title: "മഹതി ആയിഷ", author: "സ്വാലിഹ് നിസാമി" },
  { code: "HW7", title: "ഫാത്തിമ", author: "മോയിൻ മലയമ്മ" },
  { code: "HW8", title: "നന്മയുടെ ഉമ്മ റാബിയത്തുൽ അദവിയ", author: "എ എച്ച് കോട്ടപ്പുഴ" },
  { code: "HW9", title: "ബീവി സുബൈദ", author: "അഹ്മദ് ചെമ്മാട്" },
  { code: "HW10", title: "നാലു പൂക്കൾ", author: "കൊടുവള്ളി അബ്ദുൽ ഖാദർ" },
  { code: "HW11", title: "സ്വർഗ്ഗം തേടിയ ഒരു വനിതയുടെ യാത്ര", author: "സ്വഫുവാൻ സുഹൈൽ" },
  { code: "HW12", title: "ട്രൈഗ്രീസിന്റെ പുത്രി", author: "ഹുസൈൻ രണ്ടത്താണി" },
  { code: "HW13", title: "ബീവി റാബിയത്തുൽ അദബിയ", author: "അഹ്മദ് മുസ്ലിയാർ" },
  { code: "HW14", title: "ഇവൾ സൗഭാഗ്യവതി", author: "ഡോ ആയിദ് അൽകർണി" },
  { code: "HW15", title: "പർദ്ദയണിഞ്ഞ കലാകാരികൾ", author: "ഹൈദരലി ശാന്തപുരം" },
  { code: "HW16", title: "അസ്മാ ബീവി റളിയള്ളാഹു അൻഹ", author: "കെ കുഞ്ഞാമു" },
  { code: "HW17", title: "ആസിയ ബീവി", author: "പി എം കെ ഫൈസി" },
  { code: "HW18", title: "സുറാഖയുടെ മകൾ", author: "ഉസ്മാൻ നിസാമി കക്കാട്" },
  { code: "HW19", title: "നഫീസത്തുൽ മിസ്രിയ", author: "ഇല്യാസ് ചെറിയ മുണ്ടം" },
  { code: "HW20", title: "ഉമ്മു ഐമൻ", author: "കൊടുവള്ളി അബ്ദുൽ ഖാദിർ" },
  { code: "HW21", title: "സൗദ സൗഭാഗ്യം", author: "കെ വി കെ ബുഖാരി" },
  { code: "HW22", title: "ഉമ്മഹാത്തുൽ മുഅ്മിനീൻ", author: "മുഹമ്മദ് ബുഹാരി" },
  { code: "HW23", title: "നഫീസത്തുൽ മിസിരിയ", author: "മോയിൻ ഹുദവി" },
  { code: "HW24", title: "ഉമ്മുൽ മുഅമിനീൻ ആയിഷ", author: "സുലൈമാൻ നദ്വി" },
  { code: "HW25", title: "സ്വഹാബി വനിതകൾ", author: "അബ്ദുൽ കരീം" },
  { code: "HW26", title: "നിലാവൊഴുകുന്ന മരക്കാടുകൾ", author: "" },
  { code: "HW27", title: "ബീവി ഖദീജ", author: "മുജീബ് റഹ്മാൻ" },
  { code: "HW28", title: "ബീവി ആസിയ", author: "മോയിൻ" },
  { code: "HW29", title: "ഹിന്ദ്", author: "അബ്ദുൽ ഖാദിർ കൊടുവള്ളി" },
  { code: "HW30", title: "നഫീസത്തുൽ മിസിരിയ", author: "അബ്ദുൽ മജീദ്" },
  { code: "HW31", title: "ഉമ്മുകുൽസും", author: "മുജീബ് റഹ്മാൻ" },
  { code: "HW32", title: "ഫാത്തിമ", author: "അക്ബർ വഹബി" },
  { code: "HW33", title: "ഹലീമ", author: "മുഹമ്മദ്" },
  { code: "HW34", title: "ആയിഷ", author: "കൊടുവള്ളി അബ്ദുൽ ഖാദർ" },
  { code: "HW35", title: "മഹിളാ മുത്തുകൾ", author: "സ്വാദിഖ് അൻവരി" },
  { code: "HW36", title: "ബീവി ഫാത്തിമ", author: "ഫാറൂഖ് ബുഖാരി" },
  { code: "HW37", title: "മാതൃ രത്നങ്ങൾ", author: "ഇബിനു മൂസ" },
  { code: "HW38", title: "ഹാജറ ബീവി", author: "സാലിം നദ്‌വി" },
  { code: "HW39", title: "ഞാൻ ഹലീമ", author: "മുഹമ്മദ്" },
  { code: "HW40", title: "മറിയം ബീവി", author: "കൊടുവള്ളി അബ്ദുൽ ഖാദർ" },
  { code: "HW41", title: "മാതൃ രത്നങ്ങൾ", author: "വിപിനും മൂസ" },
  { code: "HW42", title: "ഫാത്തിമ", author: "കൊടുവള്ളി അബ്ദുൽ ഖാദർ" },
  { code: "HW43", title: "ആയിഷ", author: "മുഹമ്മദ് അജ്മൽ നൂറാനി" },
  { code: "HW44", title: "മാണിക്യ മലർ ബീവി ഖദീജ", author: "മുഹമ്മദ് പാറന്നൂർ" },
  { code: "HW45", title: "അസ്മാഹ് ബിൻത് അബൂബക്കർ", author: "മുഹമ്മദ് പറന്നൂർ" },
  { code: "HW48", title: "ബീവി ഉമ്മു ഉമാറ", author: "മുഹമ്മദ് പറന്നൂർ" },
  { code: "HW49", title: "ബീവി ഫാത്തിമ", author: "മുഹമ്മദ് ഫാറൂഖ് ബുഖാരി" },
  { code: "SM1", title: "കണക്കിലെ എളുപ്പവഴികൾ", author: "ടി ശിവദാസ്" },
  { code: "SM2", title: "കണ്ടുപഠിച്ചാൽ കണക്ക് എളുപ്പം", author: "മാധവൻ പള്ളത്തേരി" },
  { code: "SM3", title: "ഭാരതീയ ഗണിതം", author: "പ്രൊഫൈൽ രാമചന്ദ്രമേനോൻ" },
  { code: "SM4", title: "കുസൃതി കണക്കുകൾ", author: "എൻ ആർ രാജീവ് കുമാർ" },
  { code: "SM5", title: "മനക്കണക്ക്", author: "കെ കെ വാസു" },
  { code: "SM6", title: "ഗണിതം ലളിതം", author: "പള്ളിയറ ശ്രീധരൻ" },
  { code: "SM7", title: "കണക്ക് വരയും കുറിയും", author: "പി കെ കൊച്ചു നാരായണൻ" },
  { code: "SM8", title: "ഗണിതം എന്റെളുപ്പം", author: "എം എസ് ഖാൻ" },
  { code: "SM9", title: "ഒന്നുമില്ലായ്മയുടെ ശ്യാമ സൗന്ദര്യം", author: "ഗണിതം എന്റെളുപ്പം" },
  { code: "SM10", title: "ഗണിതം ലളിതം", author: "പള്ളിയറ ശ്രീധരൻ" },
  { code: "SPY1", title: "ജീവിത ഗാനം", author: "പി എൻ ദാസ്" },
  { code: "SPY2", title: "സത്സംഗ പിയൂഷം", author: "ബാലകൃഷ്ണൻ നായർ" },
  { code: "SPY3", title: "റൂമിയുടെ ആകാശം", author: "സൂഫി" },
  { code: "SPY4", title: "മിസ്റ്റിക് റോസ്", author: "സിദ്ധീഖ്" },
  { code: "SPY5", title: "സൂക്തി സമാഹാരം", author: "ചാക്കോ" },
  { code: "SPY6", title: "യാത്ര ബാഷ്പം", author: "സൂഫി" },
  { code: "SPY7", title: "അകക്കാഴ്ച", author: "സദ്ഗുരു" },
  { code: "SPY8", title: "ബൃഹദാരണ്യ കോപനിഷത്ത്", author: "ശിവശങ്കരൻ നായർ" },
  { code: "SPY9", title: "അഷ്ടാംഗ യോഗ", author: "നരസിംഹൻ" },
  { code: "SPY10", title: "ചാണക്യ നീതി സാരം", author: "കാമാക്ഷി കുട്ടി" },
  { code: "SPY11", title: "ആത്മവെളിച്ചം", author: "അബ്ദുൽ മജീദ്" },
  { code: "SPY12", title: "ദൈവത്തിൻറെ ചുംബനങ്ങൾ", author: "ഖലീൽ ജിബ്രാൻ" },
  { code: "SPY13", title: "മുസ്ലിമിന്റെ ഒരു ദിവസം", author: "ഇസ്മായിൽ മുജദിനി" },
  { code: "SPY14", title: "ഇസ്ലാമിക തത്വചിന്ത", author: "സിദ്ധീഖ്" },
  { code: "SHR1", title: "മനുഷ്യാവകാശങ്ങൾ", author: "ജി ജോ കെ മാനുവൽ" },
  { code: "SHR2", title: "വംശവൃക്ഷത്തിന്റെ വേരുകൾ", author: "സിപി അബൂബക്കർ" },
  { code: "SHR3", title: "പീഡനത്തിന് മനശാസ്ത്രം രാഷ്ട്രീയം", author: "കലിം" },
  { code: "SHR4", title: "ഭോപാലിൽ അന്ന് സംഭവിച്ചത്", author: "ഡൊമിനിക് ലാപ്പിയർ ജാവിർ മോറോ" },
  { code: "SHR5", title: "കർക്കരയേ കൊന്നതാര്", author: "മുശിരിഫ്" },
  { code: "SHR6", title: "ചരിത്രത്തിന് സംഭവിക്കുന്നത്", author: "കെ എൻ പണിക്കർ" },
  { code: "SHR7", title: "പീഡനത്തിന് എതിരെ ഒരു മാർഗ്ഗരേഖ", author: "മുഹമ്മദ് ശരീഫ്" },
  { code: "SHR8", title: "ഇരകളുടെ മാനിഫെസ്റ്റോ", author: "കെ ഇ എൻ" },
  { code: "SHR9", title: "സംവരണം", author: "അബൂബക്കർ" },
  { code: "SHR10", title: "ആദിവാസി", author: "സോമൻ കടലൂർ" },
  { code: "SHR11", title: "ജലയുദ്ധങ്ങൾ", author: "വന്ദന ശിവ" },
  { code: "SHR12", title: "സുഭാഷ് ചന്ദ്രബോസിന്റെ തിരോധാനം", author: "പി എസ് രാകേഷ്" },
  { code: "SHR13", title: "ഫലസ്തീൻ", author: "ആലിക്കുട്ടി മുസ്ലിയാർ" },
  { code: "SHR14", title: "മനുഷ്യാവകാശ സാമ്രാജ്യത്വം ഭീകരത", author: "തഫ്സൽ ഇജാസ്" },
  { code: "SHR15", title: "പാരിസ്ഥിതിയും സോഷ്യലിസവും", author: "ക്രിസ് വില്യംസ്" },
  { code: "SHR16", title: "ബാബരി മസ്ജിദ് രാമജന്മഭൂമിയോ", author: "ഹാരിസ്" },
  { code: "SHR17", title: "ബാബരി മസ്ജിദിന്റെ പതനവും മതേതര പ്രതിസന്ധിയും", author: "ഹുസൈൻ" },
  { code: "SHR18", title: "ആഗോളവൽക്കരണവും ആദിവാസികളും", author: "ഡോ മാത്യു ഐയർത്തയിൽ എസ് ജെ" },
  { code: "SHR19", title: "സാമ്രാജ്യത്തെ ഭീകരത ചരിത്ര വർത്തമാനം", author: "വിനിൻപെര ജർമ്മനി സിബ്ബുക്ക്" },
  { code: "SHR20", title: "വിദ്വേഷത്തിന്റെ വിളവെടുപ്പ്", author: "കെ എം ഷാജി" },
  { code: "SHR21", title: "കുട്ടികളുടെ അവകാശങ്ങൾ", author: "അധ്യ കാളീശ്വരം രാജ്" },
  { code: "SHR22", title: "ഗുജറാത്ത്", author: "ആർ ബി ശ്രീകുമാർ" },
  { code: "SHR23", title: "മനുഷ്യാവകാശങ്ങൾ", author: "സിജോ കെ മാനുവൽ" },
  { code: "SHR24", title: "മനുഷ്യാവകാശ പ്രവർത്തകർക്ക്", author: "അധ്യ എം എം അലിയാർ" },
  { code: "SHR25", title: "പാരിസ്ഥിതിക പരിപ്രേക്ഷ്യം", author: "എ എൻ സത്യദാസ്" },
  { code: "SHR26", title: "സംവരണം", author: "ഡോ പി എ അബൂബക്കർ" },
  { code: "SHR27", title: "കാടുകളും ആദിവാസികളും മുളങ്കാടുകളും", author: "കെ ആർ സതീശൻ നായർ" },
  { code: "SHR28", title: "ബഹുസ്വരദയും ഇന്ത്യൻ മുസ്ലിങ്ങളും", author: "ഡോ എഫ് ആർ പരിധി" },
  { code: "SHR29", title: "ശ്രീലങ്ക", author: "ജയ്സൺ പാനികുളങ്ങര" },
  { code: "SHR30", title: "ശ്രീലങ്ക കണ്ണീരിന്റെ ഭൂപടം", author: "തോപ്പിൽ മുഹമ്മദ് ബീരാൻ" },
  { code: "SHR31", title: "മനുഷ്യാവകാശ പ്രവർത്തകർക്ക്", author: "അധ്യ എം എം അലിയാർ" },
].map((b) => ({ id: uid(), totalCopies: 1, availableCopies: 1, ...b }));

const SEED_STUDENTS = [
  { name: "ആയിഷ ഫാത്തിമ", className: "CLASS-1", roll: "D1" },
  { name: "മുഹമ്മദ് ഷാദിൽ", className: "CLASS-1", roll: "D2" },
  { name: "ഫാത്തിമ സുഹ്റ", className: "CLASS-2", roll: "D3" },
  { name: "അബ്ദുൽ ബാസിത്", className: "CLASS-2", roll: "D4" },
  { name: "ഖദീജ നസ്രിൻ", className: "CLASS-3", roll: "D5" },
  { name: "മുഹമ്മദ് ഫൈസൽ", className: "CLASS-3", roll: "D6" },
  { name: "സൈനബ റഹ്മത്ത്", className: "CLASS-4", roll: "D7" },
  { name: "യൂസുഫ് നിയാസ്", className: "CLASS-4", roll: "D8" },
  { name: "ഹാജറ സന", className: "CLASS-5", roll: "D9" },
  { name: "ഇസ്മായിൽ ഹംസ", className: "CLASS-5", roll: "D10" },
  { name: "മറിയം ഫിദ", className: "CLASS-6", roll: "D11" },
  { name: "അഹ്മദ് റാഷിദ്", className: "CLASS-6", roll: "D12" },
].map((s) => ({ id: uid(), ...s }));

function Modal({ title, onClose, children, wide }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className={`modal-panel ${wide ? "modal-wide" : ""}`} onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
}

function QRCodeCanvas({ value, size = 130 }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ref.current && value) {
      QRCode.toCanvas(ref.current, String(value), { width: size, margin: 1 }, (err) => {
        if (err) console.error(err);
        else setReady(true);
      });
    }
  }, [value, size]);
  
  if (!value) return null;
  return <canvas ref={ref} className="id-qrcode" style={{ display: ready ? 'block' : 'none' }} />;
}

function Avatar({ name, photoUrl, size = 42, children }) {
  const initial = (name || "?").trim().charAt(0).toUpperCase() || "?";
  return (
    <div className="avatar" style={{ width: size, height: size }}>
      {photoUrl ? <img src={photoUrl} alt="" className="avatar-img" /> : (
        <span className="avatar-letter" style={{ fontSize: Math.round(size * 0.42) }}>{initial}</span>
      )}
      {children}
    </div>
  );
}

function Scanner({ onResult, onClose, feedback }) {
  const videoRef = useRef(null);
  const readerRef = useRef(null);
  const [status, setStatus] = useState("starting");
  const [errMsg, setErrMsg] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const reader = new BrowserMultiFormatReader();
        readerRef.current = reader;
        await reader.decodeFromConstraints(
          { video: { facingMode: { ideal: "environment" } } },
          videoRef.current,
          (result) => { if (active && result) onResult(result.getText()); }
        );
        if (active) setStatus("scanning");
      } catch (e) {
        if (active) {
          setStatus("error");
          setErrMsg(e?.name === "NotAllowedError" ? "Camera permission denied." : (e?.message || "Could not access the camera."));
        }
      }
    })();
    return () => { active = false; try { readerRef.current?.reset(); } catch {} };
  }, []);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Scan QR Code</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body">
          <div className="scanner-video-wrap">
            <video ref={videoRef} className="scanner-video" muted playsInline />
            <div className="scanner-frame" />
            {feedback && (
              <div className={`scan-flash scan-flash-${feedback.type}`}>
                {feedback.type === "success" && <Check size={52} color="#fff" />}
                {feedback.type === "error" && <X size={52} color="#fff" />}
                {feedback.type === "warning" && <AlertTriangle size={52} color="#fff" />}
                {feedback.message && <div className="scan-flash-msg">{feedback.message}</div>}
              </div>
            )}
          </div>
          {status === "starting" && <div className="empty">Starting camera...</div>}
          {status === "error" && <div className="lock-error">{errMsg}</div>}
          <div className="lock-hint">Point the camera at the QR code on the card.</div>
        </div>
      </div>
    </div>
  );
}

function DesktopScannerWaiting({ onClose, onUseCamera, feedback }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-head">
          <h2>Scan QR Code</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        <div className="modal-body" style={{ textAlign: "center", padding: "0.5rem 0.4rem 1.2rem" }}>
          {feedback ? (
            <div className={`scan-feedback-inline scan-feedback-${feedback.type}`}>
              {feedback.type === "success" && <Check size={56} />}
              {feedback.type === "error" && <X size={56} />}
              {feedback.type === "warning" && <AlertTriangle size={56} />}
              {feedback.message && <div className="scan-feedback-msg">{feedback.message}</div>}
            </div>
          ) : (
            <>
              <div className="pulse-icon"><QrCode size={56} /></div>
              <h3 style={{ marginTop: "1.2rem", marginBottom: "0.4rem", fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", color: "var(--navy)", fontSize: "1.05rem" }}>
                Waiting for scan…
              </h3>
              <p style={{ color: "var(--text-soft)", fontSize: "0.86rem", margin: "0 0.5rem", lineHeight: 1.5 }}>
                Point your connected QR scanner at the code — it will be captured automatically.
              </p>
              <p style={{ color: "var(--text-soft)", fontSize: "0.76rem", marginTop: "1.2rem" }}>
                No scanner?{" "}
                <button type="button" style={{ background: "none", border: "none", color: "var(--indigo)", textDecoration: "underline", cursor: "pointer", padding: 0, fontSize: "inherit", fontWeight: 600 }} onClick={onUseCamera}>
                  Use camera instead
                </button>
              </p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

// ==========================================
// PUBLIC CATALOG (STUDENT VIEW) - ENHANCED
// Wishlist + Voice Search + Sort + Trending
// ==========================================
export function PublicCatalog() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [selectedBook, setSelectedBook] = useState(null);
  const [sortBy, setSortBy] = useState("code");
  const [pendingSort, setPendingSort] = useState("code");
  const [availableOnly, setAvailableOnly] = useState(false);
  const [showSortMenu, setShowSortMenu] = useState(false);
  const [viewMode, setViewMode] = useState("browse");
  const [menuOpen, setMenuOpen] = useState(false);
  const [categoriesOpen, setCategoriesOpen] = useState(false);
  const [settingsCategories, setSettingsCategories] = useState([]);
  const [categoryMeta, setCategoryMeta] = useState({});
  const [visibleCount, setVisibleCount] = useState(24);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [listening, setListening] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(false);
  const [voiceHint, setVoiceHint] = useState("");
  const observerTarget = useRef(null);
  const sortMenuRef = useRef(null);
  const recognitionRef = useRef(null);

  const [likedIds, setLikedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nmmi_liked_books") || "[]"); } catch { return []; }
  });

  const [wishlistIds, setWishlistIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nmmi_wishlist") || "[]"); } catch { return []; }
  });

  const [recentIds, setRecentIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem("nmmi_recent_books") || "[]"); } catch { return []; }
  });

  const [likeAnimId, setLikeAnimId] = useState(null);

  useEffect(() => {
    // Student catalogue reads ONE static file (books.json, refreshed by GitHub Actions)
    // instead of ~4500 Firestore documents on every visit. Falls back to Firestore if the file is missing.
    let unsub = null;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/books.json", { cache: "no-cache" });
        if (!res.ok) throw new Error("no books.json");
        const list = await res.json();
        if (!Array.isArray(list) || list.length === 0) throw new Error("empty books.json");
        if (!cancelled) { setBooks(list); setLoading(false); }
      } catch {
        if (cancelled) return;
        unsub = onSnapshot(collection(db, "books"),
          (qsnap) => { setBooks(qsnap.docs.map((d) => ({ id: d.id, ...d.data() }))); setLoading(false); },
          () => setLoading(false)
        );
      }
    })();
    return () => { cancelled = true; if (unsub) unsub(); };
  }, []);

  useEffect(() => {
    const unsub = onSnapshot(doc(db, "settings", "bookCategories"),
      (snap) => {
        if (!snap.exists()) {
          setSettingsCategories([]);
          setCategoryMeta({});
          return;
        }
        const data = snap.data() || {};
        const list = Array.isArray(data.list) ? data.list.map(String) : [];
        const meta = data.meta && typeof data.meta === "object" ? data.meta : {};
        setSettingsCategories(list);
        setCategoryMeta(meta);
      },
      () => { setSettingsCategories([]); setCategoryMeta({}); }
    );
    return unsub;
  }, []);

  useEffect(() => {
    const SR = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);
    setVoiceSupported(!!SR);
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 420);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (sortMenuRef.current && !sortMenuRef.current.contains(e.target)) setShowSortMenu(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  useEffect(() => {
    return () => {
      try { recognitionRef.current?.stop(); } catch {}
    };
  }, []);

  const categoriesList = useMemo(() => {
    const cats = new Set();
    settingsCategories.forEach((c) => {
      const t = String(c || "").trim();
      if (t && t !== UNCATEGORIZED) cats.add(t);
    });
    books.forEach((b) => {
      const t = String(b.category || "").trim();
      if (t && t !== UNCATEGORIZED) cats.add(t);
    });
    return Array.from(cats).sort((a, b) =>
      a.localeCompare(b, undefined, { sensitivity: "base", numeric: true })
    );
  }, [books, settingsCategories]);

  const categoryDisplayName = (code) => {
    const label = categoryMeta[code]?.label;
    if (label && String(label).trim()) return `${code} · ${String(label).trim()}`;
    return code;
  };

  const categoryCounts = useMemo(() => {
    const map = { ALL: books.length };
    books.forEach((b) => {
      const c = (b.category && b.category.trim()) || UNCATEGORIZED;
      map[c] = (map[c] || 0) + 1;
    });
    return map;
  }, [books]);

  const wishlistBooks = useMemo(() => {
    const set = new Set(wishlistIds);
    return books.filter((b) => set.has(b.id));
  }, [books, wishlistIds]);

  const filtered = useMemo(() => {
    let list = viewMode === "wishlist" ? [...wishlistBooks] : [...books];
    if (selectedCategory !== "ALL") {
      list = list.filter((b) => (b.category || UNCATEGORIZED) === selectedCategory);
    }
    if (availableOnly) {
      list = list.filter((b) => (b.availableCopies || 0) > 0);
    }
    const q = query.trim().toLowerCase();
    if (q) {
      list = list.filter((b) =>
        (b.title || "").toLowerCase().includes(q) ||
        (b.author || "").toLowerCase().includes(q) ||
        normCode(b.code).includes(normCode(q))
      );
    }
    if (sortBy === "code") {
      list.sort((a, b) => (a.code || "").localeCompare(b.code || "", undefined, { numeric: true, sensitivity: "base" }));
    } else if (sortBy === "popular") {
      list.sort((a, b) => (b.likes || 0) - (a.likes || 0) || (a.title || "").localeCompare(b.title || "", "ml"));
    } else if (sortBy === "available") {
      list.sort((a, b) => (b.availableCopies || 0) - (a.availableCopies || 0) || (a.title || "").localeCompare(b.title || "", "ml"));
    } else if (sortBy === "title") {
      list.sort((a, b) => (a.title || "").localeCompare(b.title || "", "ml"));
    } else if (sortBy === "newest") {
      list.sort((a, b) => String(b.id || "").localeCompare(String(a.id || "")));
    }
    return list;
  }, [query, books, selectedCategory, sortBy, availableOnly, viewMode, wishlistBooks]);

  const trending = useMemo(() => {
    return [...books]
      .filter((b) => (b.likes || 0) > 0)
      .sort((a, b) => (b.likes || 0) - (a.likes || 0))
      .slice(0, 8);
  }, [books]);

  const recentBooks = useMemo(() => {
    return recentIds.map((id) => books.find((b) => b.id === id)).filter(Boolean).slice(0, 6);
  }, [recentIds, books]);

  const stats = useMemo(() => {
    const available = books.reduce((s, b) => s + (b.availableCopies > 0 ? 1 : 0), 0);
    return { total: books.length, available, categories: categoriesList.length, wishlist: wishlistIds.length };
  }, [books, categoriesList, wishlistIds]);

  useEffect(() => {
    setVisibleCount(24);
  }, [query, selectedCategory, sortBy, availableOnly, viewMode]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && visibleCount < filtered.length) {
          setVisibleCount((prev) => prev + 24);
        }
      },
      { threshold: 0.1, rootMargin: "120px" }
    );
    if (observerTarget.current) observer.observe(observerTarget.current);
    return () => {
      if (observerTarget.current) observer.unobserve(observerTarget.current);
    };
  }, [visibleCount, filtered.length]);

  const openBook = (book) => {
    setSelectedBook(book);
    // books.json can be a few hours old, so fetch just this one book live (1 read) for current availability
    getDoc(doc(db, "books", book.id)).then((snap) => {
      if (!snap.exists()) return;
      const fresh = { id: snap.id, ...snap.data() };
      setSelectedBook((cur) => (cur && cur.id === book.id ? { ...cur, ...fresh } : cur));
      setBooks((list) => list.map((b) => (b.id === book.id ? { ...b, ...fresh } : b)));
    }).catch(() => {});
    const next = [book.id, ...recentIds.filter((id) => id !== book.id)].slice(0, 12);
    setRecentIds(next);
    try { localStorage.setItem("nmmi_recent_books", JSON.stringify(next)); } catch {}
  };

  const handleLike = async (e, book) => {
    e.stopPropagation();
    e.preventDefault();
    const isCurrentlyLiked = likedIds.includes(book.id);
    const newLikedIds = isCurrentlyLiked
      ? likedIds.filter((id) => id !== book.id)
      : [...likedIds, book.id];
    if (!isCurrentlyLiked) {
      setLikeAnimId(book.id);
      setTimeout(() => setLikeAnimId(null), 600);
    }
    setLikedIds(newLikedIds);
    try { localStorage.setItem("nmmi_liked_books", JSON.stringify(newLikedIds)); } catch {}
    try {
      await updateDoc(doc(db, "books", book.id), { likes: increment(isCurrentlyLiked ? -1 : 1) });
    } catch (err) {
      console.error(err);
      setLikedIds(likedIds);
      try { localStorage.setItem("nmmi_liked_books", JSON.stringify(likedIds)); } catch {}
    }
  };

  const toggleWishlist = (e, book) => {
    e.stopPropagation();
    e.preventDefault();
    const has = wishlistIds.includes(book.id);
    const next = has ? wishlistIds.filter((id) => id !== book.id) : [...wishlistIds, book.id];
    setWishlistIds(next);
    try { localStorage.setItem("nmmi_wishlist", JSON.stringify(next)); } catch {}
  };

  const handleShare = async (book) => {
    const text = `${book.title}${book.author ? `  ${book.author}` : ""} | NMMI Islamic Library`;
    try {
      if (navigator.share) {
        await navigator.share({ title: book.title, text });
      } else {
        await navigator.clipboard.writeText(text);
        alert("Book details copied!");
      }
    } catch {}
  };

  const startVoiceSearch = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      setVoiceHint("Voice search not supported on this browser");
      setTimeout(() => setVoiceHint(""), 2500);
      return;
    }
    try { recognitionRef.current?.stop(); } catch {}
    const rec = new SR();
    recognitionRef.current = rec;
    rec.lang = "ml-IN";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    rec.onstart = () => {
      setListening(true);
      setVoiceHint("Listening& speak book name or author");
    };
    rec.onresult = (event) => {
      const transcript = (event.results[0][0].transcript || "").trim();
      if (transcript) {
        setQuery(transcript);
        setViewMode("browse");
        setVoiceHint(`Searching: ${transcript}`);
        setTimeout(() => setVoiceHint(""), 2000);
      }
    };
    rec.onerror = () => {
      setListening(false);
      setVoiceHint("Couldn't hear  try again");
      setTimeout(() => setVoiceHint(""), 2000);
    };
    rec.onend = () => setListening(false);
    try {
      rec.start();
    } catch {
      setListening(false);
      setVoiceHint("Mic busy  try again");
      setTimeout(() => setVoiceHint(""), 2000);
    }
  };

  const stopVoiceSearch = () => {
    try { recognitionRef.current?.stop(); } catch {}
    setListening(false);
  };

  const liveSelectedBook = selectedBook ? books.find((b) => b.id === selectedBook.id) || selectedBook : null;

  const coverFallback = (book) => {
    const palette = ["#1B4D3E", "#8B2E3C", "#2C6E5C", "#C9A227", "#5B4B8A", "#2F6B8A"];
    const idx = (book.code || book.title || "A").charCodeAt(0) % palette.length;
    const initial = ((book.title || "?").trim().charAt(0) || "?").toUpperCase();
    return { bg: palette[idx], initial };
  };

  const sortLabels = {
    popular: "Most Liked",
    title: "A \u2013 Z",
  };

  return (
    <div className="pc-app">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anek+Malayalam:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Noto+Serif+Malayalam:wght@700;800&display=swap');
        
        .pc-app { 
          --navy:#1B4D3E; --maroon:#8B2E3C; --sky:#C9A227; --text:#2B2420; --text-soft:#7A6F5D; 
          --line:#E8DCC0; --row-bg:#FBF2D9; --bg:#FDF8ED; --indigo:#2C6E5C;
          font-family:'Anek Malayalam', 'Inter', -apple-system, sans-serif;
          min-height:100vh; background:var(--bg); color:var(--text);
          padding-bottom:4rem;
          -webkit-font-smoothing: antialiased;
          -webkit-tap-highlight-color: transparent;
          touch-action: manipulation;
        }
        .pc-app button, .pc-app input { font-family: inherit; }
        .pc-app img { max-width: 100%; height: auto; }
        
        .pc-header{padding:.7rem 1rem .5rem;background:#fff;position:sticky;top:0;z-index:20;box-shadow:0 1px 0 #eee;}
        .pc-head-row{display:flex;align-items:center;justify-content:space-between;margin-bottom:.75rem;max-width:920px;margin-left:auto;margin-right:auto;}
        .pc-brand{display:flex;align-items:center;gap:.5rem;}
        .pc-logo{width:48px;height:48px;border-radius:50%;object-fit:cover;display:block;flex-shrink:0;}
        .pc-brand-text b{display:block;font-weight:800;font-size:1.3rem;color:#5DB731;line-height:1;}
        .pc-brand-text span{display:block;font-size:.62rem;font-weight:700;letter-spacing:.07em;color:#3F3A35;margin-top:3px;}
        .pc-head-actions{display:flex;align-items:center;gap:1.2rem;}
        .pc-icon-btn{position:relative;background:none;border:none;padding:0;color:#48423C;cursor:pointer;display:flex;}
        .pc-icon-btn .dot{position:absolute;top:-6px;right:-9px;background:#E84545;color:#fff;font-size:.62rem;font-weight:800;min-width:16px;height:16px;border-radius:999px;display:flex;align-items:center;justify-content:center;}
        
        .pc-stats { display:flex; justify-content:center; gap:.7rem; margin-top:.7rem; flex-wrap:wrap; }
        .pc-stat {
          font-size:.72rem; color:var(--text-soft); font-weight:600;
          background:#fff; border:1px solid var(--line); border-radius:999px; padding:.25rem .7rem;
        }
        .pc-stat b { color:var(--navy); font-weight:800; }
        
        .pc-tabs {
          display:flex; gap:.4rem; justify-content:center; margin-top:.75rem;
        }
        .pc-tab {
          display:inline-flex; align-items:center; gap:.35rem; background:transparent; border:1px solid var(--line);
          border-radius:999px; padding:.4rem .95rem; font-size:.82rem; font-weight:700; cursor:pointer;
          color:var(--text-soft); font-family:inherit; transition:all .15s;
        }
        .pc-tab.active { background:var(--navy); color:#fff; border-color:var(--navy); }
        .pc-tab .badge {
          background:rgba(255,255,255,.25); font-size:.68rem; padding:.05rem .4rem; border-radius:999px; font-weight:800;
        }
        .pc-tab:not(.active) .badge { background:var(--row-bg); color:var(--navy); }
        
        .pc-searchbar{display:flex;align-items:center;background:#F3EBE0;border:2px solid #D9D2C3;border-radius:999px;overflow:hidden;max-width:920px;margin:0 auto;}
        .pc-search{flex:1;min-width:0;border:none;background:transparent;padding:.8rem 1.1rem;font-size:1rem;color:var(--text);font-family:'Anek Malayalam', inherit;}
        .pc-search:focus{outline:none;}
        .pc-search-go{width:58px;align-self:stretch;border:none;background:#5DB731;color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;}
        .pc-mic-btn{width:34px;height:34px;margin-right:.25rem;border-radius:50%;border:none;background:transparent;color:#7A6F5D;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;}
        .pc-mic-btn.listening{background:var(--maroon);color:#fff;animation:micPulse 1.2s ease-in-out infinite;}
        @keyframes micPulse {
          0%,100% { box-shadow:0 0 0 0 rgba(139,46,60,.45); }
          50% { box-shadow:0 0 0 10px rgba(139,46,60,0); }
        }
        .pc-voice-hint {
          text-align:center; font-size:.78rem; color:var(--maroon); font-weight:600;
          padding:.2rem 1.1rem .1rem; max-width:920px; margin:0 auto; min-height:1.1rem;
        }
        
        .pc-toolbar {
          display:flex; align-items:center; gap:.5rem; padding:.4rem 1.1rem .55rem; max-width:920px; margin:0 auto; flex-wrap:wrap;
        }
        .pc-filter-btn, .pc-sort-btn {
          display:inline-flex; align-items:center; gap:.35rem; background:#fff; border:1px solid var(--line);
          border-radius:999px; padding:.4rem .85rem; font-size:.8rem; font-weight:600; cursor:pointer;
          color:var(--text); font-family:inherit; transition:all .15s;
        }
        .pc-filter-btn.active { background:var(--navy); color:#fff; border-color:var(--navy); }
        .pc-sort-wrap { position:relative; margin-left:auto; }
        .pc-sort-menu {
          position:absolute; right:0; top:calc(100% + 6px); background:#fff; border:1px solid var(--line);
          border-radius:12px; box-shadow:0 8px 24px rgba(0,0,0,.12); min-width:170px; z-index:30; overflow:hidden;
        }
        .pc-sort-menu button {
          display:block; width:100%; text-align:left; padding:.55rem .9rem; border:none; background:none;
          font-size:.84rem; font-weight:600; cursor:pointer; color:var(--text); font-family:inherit;
        }
        .pc-sort-menu button:hover { background:var(--row-bg); }
        .pc-sort-menu button.active { color:var(--navy); background:#EAF2EB; }
        .pc-toolbar { justify-content:flex-end; }
        .pc-sortbtn {
          display:inline-flex; align-items:center; gap:.45rem; background:none; border:none; padding:.2rem .1rem;
          font-size:1.05rem; font-weight:700; color:#2D2D3A; cursor:pointer; font-family:inherit;
        }
        .pc-sorticon { position:relative; display:inline-flex; color:#4A4A5A; }
        .pc-sortdot { position:absolute; top:-3px; right:-4px; width:9px; height:9px; border-radius:50%; background:#E84545; }
        .pc-sheet-backdrop { position:fixed; inset:0; background:rgba(0,0,0,.45); z-index:95; animation:pcFadeIn .2s ease; }
        .pc-sheet {
          position:fixed; left:0; right:0; bottom:0; z-index:96; background:#fff; max-width:920px; margin:0 auto;
          border-radius:16px 16px 0 0; animation:pcSheetUp .25s ease;
        }
        @keyframes pcSheetUp { from { transform:translateY(100%); } to { transform:translateY(0); } }
        .pc-sheet-close {
          position:absolute; left:50%; top:-26px; transform:translateX(-50%); width:48px; height:48px; border-radius:50%;
          border:none; background:#E84545; color:#fff; display:flex; align-items:center; justify-content:center; cursor:pointer;
          box-shadow:0 2px 8px rgba(0,0,0,.25);
        }
        .pc-sheet-title {
          display:flex; align-items:center; gap:.8rem; padding:1.8rem 1.1rem 1rem; color:#4A4A5A;
          font-family:'Playfair Display', serif; font-weight:800; font-size:1.6rem; color:#232B33;
        }
        .pc-sheet-title svg { color:#4A4A5A; }
        .pc-sheet-options { padding:0 .6rem .8rem; }
        .pc-sheet-options button {
          display:block; width:100%; text-align:left; padding:1rem 1rem; border:none; background:#fff; border-radius:12px;
          font-size:1.1rem; color:#5A5A68; cursor:pointer; font-family:inherit; font-weight:500;
        }
        .pc-sheet-options button.active { background:#F1F1F1; color:#2D2D3A; font-weight:700; }
        .pc-sheet-footer { display:flex; align-items:center; border-top:1px solid #E3E3E3; padding-bottom:env(safe-area-inset-bottom,0px); }
        .pc-sheet-footer button {
          flex:1; padding:1.35rem 0; border:none; background:#fff; font-size:1.05rem; font-weight:700;
          letter-spacing:.12em; cursor:pointer; font-family:inherit;
        }
        .pc-sheet-footer .reset { color:#2D2D3A; }
        .pc-sheet-footer .apply { color:#E84545; }
        .pc-sheet-footer .divider { width:2px; height:3rem; background:#D6D6D6; }
        
        .pc-cat-scroll { display:flex; gap:.45rem; overflow-x:auto; padding:.3rem 1.1rem .65rem; max-width:920px; margin:0 auto; scrollbar-width:none; }
        .pc-cat-scroll::-webkit-scrollbar { display:none; }
        .pc-cat-btn { 
          white-space:nowrap; background:#fff; border:1px solid var(--line); color:var(--text); 
          padding:.38rem .85rem; border-radius:999px; font-size:.8rem; font-weight:600; cursor:pointer; 
          transition:all .18s; font-family:'Anek Malayalam', inherit; display:inline-flex; align-items:center; gap:.35rem;
        }
        .pc-cat-btn .count { font-size:.68rem; opacity:.7; font-weight:700; }
        .pc-cat-btn.active { background:var(--navy); color:#fff; border-color:var(--navy); }
        .pc-cat-btn.active .count { opacity:.9; }
        
        .pc-section { max-width:920px; margin:0 auto; padding:0 1.1rem 1rem; }
        .pc-section-head {
          display:flex; align-items:center; gap:.5rem; margin-bottom:.7rem;
          font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif; font-weight:700; font-size:1.05rem; color:#5DB731;
        }
        .pc-section-head svg { color:#5DB731; }
        
        .pc-hscroll {
          display:flex; gap:.75rem; overflow-x:auto; padding-bottom:.4rem; scrollbar-width:thin;
          scroll-snap-type:x mandatory;
          -webkit-overflow-scrolling: touch;
          overscroll-behavior-x: contain;
        }
        .pc-hscroll::-webkit-scrollbar { height:4px; }
        .pc-hscroll::-webkit-scrollbar-thumb { background:var(--line); border-radius:4px; }
        
        .pc-mini-card {
          flex:0 0 120px; scroll-snap-align:start; background:#fff; border-radius:10px; overflow:hidden;
          border:1px solid var(--line); cursor:pointer; transition:transform .2s, box-shadow .2s;
          box-shadow:0 2px 8px rgba(43,36,32,0.05);
        }
        .pc-mini-card:hover { transform:translateY(-3px); box-shadow:0 6px 16px rgba(43,36,32,0.1); }
        .pc-mini-cover { width:100%; aspect-ratio:2/3; background:#eee; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .pc-mini-cover img { width:100%; height:100%; object-fit:cover; }
        .pc-mini-title { color:#111; font-size:.72rem; font-weight:700; padding:.4rem .45rem .5rem; line-height:1.3; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
        
        .pc-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(150px, 1fr)); gap:1rem; padding:0.5rem 1.1rem 3rem; max-width:920px; margin:0 auto; }
        @media(min-width: 600px) { .pc-grid { grid-template-columns:repeat(auto-fill, minmax(175px, 1fr)); gap:1.25rem; } }
        
        .pc-card { 
          background:#fff; border-radius:12px; overflow:hidden; box-shadow:0 4px 12px rgba(43,36,32,0.06); 
          cursor:pointer; transition:transform .22s ease, box-shadow .22s ease; display:flex; flex-direction:column; 
          border:1px solid var(--line); position:relative;
        }
        @media (hover:hover) {
          .pc-card:hover { transform:translateY(-4px); box-shadow:0 10px 28px rgba(43,36,32,0.12); }
          .pc-mini-card:hover { transform:translateY(-3px); box-shadow:0 6px 16px rgba(43,36,32,0.1); }
        }
        .pc-card:active { transform:scale(0.98); }
        .pc-wishlist-flag {
          position:absolute; top:8px; right:8px; z-index:2; background:rgba(255,255,255,.92);
          border:none; border-radius:50%; width:30px; height:30px; display:flex; align-items:center; justify-content:center;
          cursor:pointer; box-shadow:0 2px 6px rgba(0,0,0,.12); color:var(--text-soft);
        }
        .pc-wishlist-flag.on { color:#C9A227; }
        
        .pc-cover-wrap { width:100%; aspect-ratio:2/3; background:#f0f0f0; position:relative; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .pc-cover-img { width:100%; height:100%; object-fit:cover; }
        .pc-cover-fallback { 
          width:100%; height:100%; display:flex; flex-direction:column; align-items:center; justify-content:center; 
          color:#fff; font-weight:800; font-size:2rem; letter-spacing:.02em;
        }
        .pc-cover-fallback span { font-size:.65rem; font-weight:600; opacity:.85; margin-top:.35rem; max-width:80%; text-align:center; line-height:1.2; }
        
        .pc-card-info { padding:.75rem; display:flex; flex-direction:column; flex:1; }
        .pc-title { font-family: 'Anek Malayalam', sans-serif; font-weight:700; font-size:.95rem; color:#111; line-height:1.35; margin-bottom:.15rem; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; overflow:hidden; }
        .pc-author { font-size:.78rem; color:var(--text-soft); margin-bottom:.45rem; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
        
        .pc-badge { font-size:.68rem; font-weight:700; padding:.18rem .4rem; border-radius:4px; display:inline-block; }
        .pc-avail { background:#E1F0E6; color:#1F7A52; }
        .pc-out { background:#F3E1E0; color:#8B2E3C; }
        
        .pc-like-btn {
          background:none; border:none; display:flex; align-items:center; gap:4px; cursor:pointer; 
          padding:4px 0; outline:none; -webkit-tap-highlight-color:transparent; position:relative;
        }
        .pc-like-btn.anim svg { animation:heartPop .5s ease; }
        @keyframes heartPop {
          0% { transform:scale(1); } 25% { transform:scale(1.35); } 50% { transform:scale(0.95); } 100% { transform:scale(1); }
        }
        
        .pc-empty { text-align:center; padding:3rem 1.2rem; color:var(--text-soft); font-size:1rem; grid-column:1/-1; }
        .pc-empty-icon { margin-bottom:.8rem; opacity:.5; }
        .pc-loading-more { grid-column:1/-1; text-align:center; padding:1.5rem; color:var(--text-soft); font-size:0.88rem; }
        
        .pc-skeleton { background:linear-gradient(90deg,#f0ebe0 25%,#f8f4ea 50%,#f0ebe0 75%); background-size:200% 100%; animation:shimmer 1.2s infinite; border-radius:8px; }
        @keyframes shimmer { 0%{background-position:200% 0} 100%{background-position:-200% 0} }
        .pc-skel-card { background:#fff; border-radius:12px; overflow:hidden; border:1px solid var(--line); }
        .pc-skel-cover { width:100%; aspect-ratio:2/3; }
        .pc-skel-line { height:12px; margin:.5rem .7rem; border-radius:4px; }
        .pc-skel-line.short { width:55%; }
        
        .pc-scroll-top {
          position:fixed; bottom:1.4rem; right:1.2rem; z-index:40; width:44px; height:44px; border-radius:50%;
          background:var(--navy); color:#fff; border:none; box-shadow:0 4px 16px rgba(27,77,62,.35);
          display:flex; align-items:center; justify-content:center; cursor:pointer; transition:opacity .2s, transform .2s;
        }
        .pc-scroll-top:hover { transform:scale(1.06); }
        
        .pc-modal-backdrop { position:fixed; inset:0; background:rgba(0,0,0,0.6); z-index:100; display:flex; align-items:center; justify-content:center; padding:1rem; backdrop-filter:blur(4px); }
        .pc-modal { background:#fff; width:100%; max-width:520px; max-height:90vh; border-radius:16px; overflow-y:auto; position:relative; animation:modalPop .28s cubic-bezier(0.16, 1, 0.3, 1); }
        @keyframes modalPop { from{opacity:0; transform:scale(.94) translateY(16px);} to{opacity:1; transform:scale(1) translateY(0);} }
        
        .pc-modal-close { position:absolute; top:1rem; right:1rem; background:rgba(0,0,0,0.5); color:#fff; border:none; border-radius:50%; width:34px; height:34px; display:flex; align-items:center; justify-content:center; cursor:pointer; z-index:2; backdrop-filter:blur(4px); }
        .pc-modal-cover { width:100%; aspect-ratio:4/3; background:#f0f0f0; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .pc-modal-cover img { width:100%; height:100%; object-fit:contain; background:#f8f8f8; }
        .pc-modal-body { padding:1.4rem 1.5rem 1.6rem; }
        .pc-modal-title { font-family:'Anek Malayalam', 'Playfair Display', serif; font-size:1.4rem; font-weight:800; color:#111; margin:0 0 .2rem; line-height:1.35; }
        .pc-modal-author { font-size:.95rem; color:var(--maroon); font-weight:600; margin-bottom:.9rem; }
        .pc-modal-meta { display:flex; gap:.45rem; flex-wrap:wrap; margin-bottom:.8rem; }
        .pc-meta-chip { background:var(--bg); border:1px solid var(--line); padding:.28rem .55rem; border-radius:6px; font-size:.78rem; color:var(--text-soft); font-weight:600; }
        .pc-modal-actions { display:flex; gap:.5rem; margin-bottom:1rem; flex-wrap:wrap; }
        .pc-action-btn {
          display:inline-flex; align-items:center; gap:.4rem; background:#fff; border:1px solid var(--line);
          padding:.5rem .9rem; border-radius:8px; cursor:pointer; font-size:.84rem; font-weight:700;
          color:var(--text); font-family:inherit; transition:background .15s;
        }
        .pc-action-btn:hover { background:var(--row-bg); }
        .pc-action-btn.on { border-color:var(--sky); background:#FBF2D9; color:var(--navy); }
        .pc-modal-desc { font-family:'Anek Malayalam', sans-serif; font-size:.98rem; line-height:1.6; color:#111; margin-top:.9rem; padding-top:.9rem; border-top:1px solid var(--line); white-space:pre-wrap; }
        .pc-result-count { font-size:.8rem; color:var(--text-soft); padding:0 1.1rem .4rem; max-width:920px; margin:0 auto; font-weight:600; }


        .pc-drawer-backdrop {
          position: fixed; inset: 0; background: rgba(0,0,0,0.42); z-index: 80;
          animation: pcFadeIn .2s ease;
        }
        @keyframes pcFadeIn { from { opacity: 0; } to { opacity: 1; } }
        .pc-drawer {
          position: fixed; top: 0; left: 0; bottom: 0; width: min(320px, 92vw);
          background: #fff; z-index: 90; box-shadow: 8px 0 28px rgba(0,0,0,0.14);
          display: flex; flex-direction: column;
          animation: pcSlideIn .25s cubic-bezier(.16,1,.3,1);
        }
        @keyframes pcSlideIn { from { transform: translateX(-102%); } to { transform: translateX(0); } }
        .pc-drawer-head {
          display: flex; align-items: center; justify-content: space-between;
          padding: 1rem 1rem 0.9rem; border-bottom: 1px solid var(--line); flex-shrink: 0;
        }
        .pc-drawer-head .title {
          font-family: 'Anek Malayalam', 'Playfair Display', serif;
          font-weight: 800; font-size: 1.05rem; color: #5DB731;
        }
        .pc-drawer-close {
          width: 36px; height: 36px; border-radius: 50%; border: none;
          background: var(--row-bg); display: flex; align-items: center; justify-content: center;
          cursor: pointer; color: var(--text);
        }
        .pc-drawer-nav {
          flex: 1; overflow-y: auto; padding: 0.45rem 0 2rem;
          -webkit-overflow-scrolling: touch;
        }
        .pc-nav-item {
          display: flex; align-items: center; gap: 0.7rem; width: 100%;
          padding: 0.85rem 1.15rem; border: none; background: transparent;
          font-size: 0.95rem; font-weight: 600; color: var(--text);
          cursor: pointer; text-align: left; font-family: inherit;
        }
        .pc-nav-item:hover { background: #F7F3E8; }
        .pc-nav-item.active { background: #EAF3EC; color: var(--navy); }
        .pc-nav-item svg { flex-shrink: 0; color: var(--navy); }
        .pc-nav-item .chev {
          margin-left: auto; color: var(--text-soft);
          transition: transform .28s cubic-bezier(.16,1,.3,1);
          display: flex; align-items: center;
        }
        .pc-nav-item .chev.open { transform: rotate(180deg); }
        .pc-nav-sub {
          display: none;
          border-left: 2px solid var(--line);
          margin-left: 1.55rem;
          padding-bottom: 0.35rem;
        }
        .pc-nav-sub.open { display: block; }
        @keyframes pcNavCatIn {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .pc-nav-sub.open .pc-nav-sub-item {
          animation: pcNavCatIn 0.2s ease both;
        }
        .pc-nav-sub-item {
          display: flex; align-items: center; justify-content: space-between;
          width: 100%; padding: 0.55rem 0.85rem 0.55rem 0.75rem;
          border: none; background: transparent; cursor: pointer;
          font-size: 0.86rem; font-weight: 600; color: var(--text);
          text-align: left; font-family: inherit; gap: 0.5rem;
        }
        .pc-nav-sub-item:hover { background: #F7F3E8; }
        .pc-nav-sub-item.active { color: var(--navy); background: #EAF3EC; }
        .pc-nav-sub-item .cat-text {
          min-width: 0; flex: 1; overflow: hidden;
        }
        .pc-nav-sub-item .cat-code {
          font-weight: 800; color: var(--navy);
        }
        .pc-nav-sub-item .cat-label {
          display: block; font-size: 0.75rem; font-weight: 600;
          color: var(--text-soft); margin-top: 0.12rem;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }
        .pc-nav-sub-item .count {
          font-size: 0.72rem; font-weight: 700; color: var(--text-soft);
          background: var(--row-bg); padding: 0.12rem 0.45rem; border-radius: 999px;
          flex-shrink: 0;
        }
        .pc-nav-sub-item.active .count { background: #fff; color: var(--navy); }
        @media (prefers-reduced-motion: reduce) {
          .pc-nav-sub.open .pc-nav-sub-item { animation: none !important; }
        }
      `}</style>

      <div className="pc-header">
        <div className="pc-head-row">
          <div className="pc-brand">
            <img src={NMMIL_LOGO} className="pc-logo" alt="NMMIL logo" />
            <div className="pc-brand-text">
              <b>NMMI LIBRARY</b>
              <span>DIGITAL BOOK CATALOG</span>
            </div>
          </div>
          <div className="pc-head-actions">
            <button type="button" className="pc-icon-btn" onClick={() => setViewMode("wishlist")} aria-label="My Favourites">
              <Heart size={27} />
              {wishlistIds.length > 0 && <span className="dot">{wishlistIds.length}</span>}
            </button>
            <button type="button" className="pc-icon-btn" onClick={() => setMenuOpen(true)} aria-label="Open menu">
              <Menu size={32} />
            </button>
          </div>
        </div>

        <div className="pc-searchbar">
          <input
            type="search"
            className="pc-search"
            placeholder={listening ? "Listening…" : "Search books, authors, code…"}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          {voiceSupported && (
            <button
              type="button"
              className={`pc-mic-btn ${listening ? "listening" : ""}`}
              onClick={listening ? stopVoiceSearch : startVoiceSearch}
              aria-label={listening ? "Stop listening" : "Voice search"}
              title={listening ? "Stop" : "Voice search (Malayalam / English)"}
            >
              {listening ? <X size={16} /> : <Mic size={18} />}
            </button>
          )}
          <button type="button" className="pc-search-go" aria-label="Search">
            <Search size={22} />
          </button>
        </div>
        <div className="pc-voice-hint">{voiceHint}</div>
      </div>


      {menuOpen && (
        <>
          <div className="pc-drawer-backdrop" onClick={() => setMenuOpen(false)} />
          <aside className="pc-drawer" role="dialog" aria-label="Catalog menu">
            <div className="pc-drawer-head">
              <div className="title">Menu</div>
              <button type="button" className="pc-drawer-close" onClick={() => setMenuOpen(false)} aria-label="Close menu">
                <X size={18} />
              </button>
            </div>
            <nav className="pc-drawer-nav">
              <button
                type="button"
                className={`pc-nav-item ${viewMode === "browse" && selectedCategory === "ALL" ? "active" : ""}`}
                onClick={() => { setViewMode("browse"); setSelectedCategory("ALL"); setMenuOpen(false); }}
              >
                <Home size={18} /> Home
              </button>
              <button
                type="button"
                className={`pc-nav-item ${viewMode === "wishlist" ? "active" : ""}`}
                onClick={() => { setViewMode("wishlist"); setMenuOpen(false); }}
              >
                <Bookmark size={18} /> My Favourites
                {wishlistIds.length > 0 && (
                  <span style={{ marginLeft: "auto", fontSize: "0.72rem", fontWeight: 700, background: "var(--row-bg)", padding: "0.12rem 0.45rem", borderRadius: 999 }}>
                    {wishlistIds.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                className="pc-nav-item"
                onClick={() => setCategoriesOpen((v) => !v)}
                aria-expanded={categoriesOpen}
              >
                <LayoutGrid size={18} /> Categories
                <span className={`chev ${categoriesOpen ? "open" : ""}`}>
                  <ChevronDown size={18} />
                </span>
              </button>
              <div className={`pc-nav-sub ${categoriesOpen ? "open" : ""}`}>
                <button
                  type="button"
                  className={`pc-nav-sub-item ${viewMode === "browse" && selectedCategory === "ALL" ? "active" : ""}`}
                  style={{ animationDelay: "0s" }}
                  onClick={() => { setViewMode("browse"); setSelectedCategory("ALL"); setMenuOpen(false); }}
                >
                  <span className="cat-text"><span className="cat-code">All Books</span></span>
                  <span className="count">{categoryCounts.ALL || 0}</span>
                </button>
                {categoriesList.map((c, i) => {
                  const label = (categoryMeta[c] && categoryMeta[c].label) ? String(categoryMeta[c].label).trim() : "";
                  return (
                    <button
                      key={c}
                      type="button"
                      className={`pc-nav-sub-item ${selectedCategory === c ? "active" : ""}`}
                      style={{ animationDelay: `${Math.min((i + 1) * 0.04, 1.2)}s` }}
                      onClick={() => { setViewMode("browse"); setSelectedCategory(c); setMenuOpen(false); }}
                    >
                      <span className="cat-text">
                        <span className="cat-code">{c}</span>
                        {label ? <span className="cat-label">{label}</span> : null}
                      </span>
                      <span className="count">{categoryCounts[c] || 0}</span>
                    </button>
                  );
                })}
                {categoriesList.length === 0 && (
                  <div style={{ padding: "0.5rem 1rem", fontSize: "0.82rem", color: "var(--text-soft)" }}>No categories yet</div>
                )}
              </div>
            </nav>
          </aside>
        </>
      )}
      


      <div className="pc-toolbar">
        <button
          type="button"
          className="pc-sortbtn"
          onClick={() => { setPendingSort(sortBy); setShowSortMenu(true); }}
          aria-label="Sort"
        >
          <span className="pc-sorticon">
            <svg width="26" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 5h13M2 12h9M2 19h13" />
              <path d="M21 4v15M17 15l4 4 4-4" />
            </svg>
            {sortBy !== "code" && <span className="pc-sortdot" />}
          </span>
          Sort
        </button>
      </div>

      {showSortMenu && (
        <>
          <div className="pc-sheet-backdrop" onClick={() => setShowSortMenu(false)} />
          <div className="pc-sheet" role="dialog" aria-label="Sort by">
            <button type="button" className="pc-sheet-close" onClick={() => setShowSortMenu(false)} aria-label="Close">
              <X size={24} />
            </button>
            <div className="pc-sheet-title">
              <svg width="30" height="28" viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M2 5h13M2 12h9M2 19h13" />
                <path d="M21 4v15M17 15l4 4 4-4" />
              </svg>
              Sort by
            </div>
            <div className="pc-sheet-options">
              {Object.entries(sortLabels).map(([key, label]) => (
                <button
                  type="button"
                  key={key}
                  className={pendingSort === key ? "active" : ""}
                  onClick={() => setPendingSort(key)}
                >
                  {label}
                </button>
              ))}
            </div>
            <div className="pc-sheet-footer">
              <button type="button" className="reset" onClick={() => setPendingSort("code")}>RESET</button>
              <span className="divider" />
              <button type="button" className="apply" onClick={() => { setSortBy(pendingSort); setShowSortMenu(false); }}>APPLY</button>
            </div>
          </div>
        </>
      )}

      {viewMode === "wishlist" && (
        <div className="pc-section" style={{ paddingBottom: ".2rem" }}>
          <div className="pc-section-head"><Bookmark size={18} /> My Favourites</div>
          <p style={{ fontSize: ".82rem", color: "var(--text-soft)", margin: "0 0 .4rem" }}>
            Saved on this device. Tap the bookmark on any book to add or remove.
          </p>
        </div>
      )}

      {!loading && filtered.length > 0 && (
        <div className="pc-result-count">
          Showing {Math.min(visibleCount, filtered.length)} of {filtered.length} book{filtered.length === 1 ? "" : "s"}
          {viewMode === "wishlist" ? " in favourites" : ""}
        </div>
      )}

      <div className="pc-grid">
        {loading ? (
          Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="pc-skel-card">
              <div className="pc-skel-cover pc-skeleton" />
              <div className="pc-skel-line pc-skeleton" />
              <div className="pc-skel-line short pc-skeleton" />
            </div>
          ))
        ) : filtered.length === 0 ? (
          <div className="pc-empty">
            <div className="pc-empty-icon">
              {viewMode === "wishlist" ? <Bookmark size={48} /> : <Library size={48} />}
            </div>
            <div style={{ fontWeight: 700, marginBottom: ".3rem" }}>
              {viewMode === "wishlist" ? "No favourites yet" : "No books found"}
            </div>
            <div style={{ fontSize: ".88rem" }}>
              {viewMode === "wishlist"
                ? "Browse books and tap the bookmark icon to save them here"
                : query
                  ? `Try a different search for "${query}"`
                  : availableOnly
                    ? "No available books in this filter"
                    : "Books will appear here soon"}
            </div>
            {viewMode === "wishlist" ? (
              <button className="pc-filter-btn" style={{ marginTop: "1rem" }} onClick={() => setViewMode("browse")}>
                Browse catalog
              </button>
            ) : (query || availableOnly || selectedCategory !== "ALL") && (
              <button
                className="pc-filter-btn"
                style={{ marginTop: "1rem" }}
                onClick={() => { setQuery(""); setAvailableOnly(false); setSelectedCategory("ALL"); }}
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            {filtered.slice(0, visibleCount).map((b) => {
              const fb = coverFallback(b);
              const liked = likedIds.includes(b.id);
              const wished = wishlistIds.includes(b.id);
              return (
                <div key={b.id} className="pc-card" onClick={() => openBook(b)}>
                  <button
                    className={`pc-wishlist-flag ${wished ? "on" : ""}`}
                    onClick={(e) => toggleWishlist(e, b)}
                    aria-label={wished ? "Remove from favourites" : "Add to favourites"}
                    title={wished ? "Remove from favourites" : "Add to favourites"}
                  >
                    <Bookmark size={15} fill={wished ? "#C9A227" : "none"} />
                  </button>
                  <div className="pc-cover-wrap">
                    {b.coverUrl ? (
                      <img src={b.coverUrl} alt={b.title} className="pc-cover-img" loading="lazy" />
                    ) : (
                      <div className="pc-cover-fallback" style={{ background: fb.bg }}>
                        {fb.initial}
                        <span>{(b.category || "").split(" ")[0] || "Book"}</span>
                      </div>
                    )}
                  </div>
                  <div className="pc-card-info">
                    <div className="pc-title">{b.title}</div>
                    <div className="pc-author">{b.author || "Unknown Author"}</div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: "auto" }}>
                      <div className={`pc-badge ${b.availableCopies > 0 ? "pc-avail" : "pc-out"}`}>
                        {b.availableCopies > 0 ? "Available" : "All Issued"}
                      </div>
                      <button
                        className={`pc-like-btn ${likeAnimId === b.id ? "anim" : ""}`}
                        onClick={(e) => handleLike(e, b)}
                      >
                        <Heart size={16} fill={liked ? "#e11d48" : "none"} color={liked ? "#e11d48" : "#7A6F5D"} />
                        <span style={{ fontSize: "0.8rem", fontWeight: 700, color: "#000", minWidth: "16px", textAlign: "center" }}>
                          {b.likes || 0}
                        </span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {visibleCount < filtered.length && (
              <div ref={observerTarget} className="pc-loading-more">Loading more books...</div>
            )}
          </>
        )}
      </div>

      {showScrollTop && (
        <button className="pc-scroll-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="Scroll to top">
          <ChevronUp size={22} />
        </button>
      )}

      {liveSelectedBook && (
        <div className="pc-modal-backdrop" onClick={() => setSelectedBook(null)}>
          <div className="pc-modal" onClick={(e) => e.stopPropagation()}>
            <button className="pc-modal-close" onClick={() => setSelectedBook(null)}><X size={18} /></button>
            <div className="pc-modal-cover">
              {liveSelectedBook.coverUrl ? (
                <img src={liveSelectedBook.coverUrl} alt={liveSelectedBook.title} />
              ) : (
                (() => {
                  const fb = coverFallback(liveSelectedBook);
                  return (
                    <div className="pc-cover-fallback" style={{ background: fb.bg, fontSize: "3.5rem", width: "100%", height: "100%" }}>
                      {fb.initial}
                    </div>
                  );
                })()
              )}
            </div>
            <div className="pc-modal-body">
              <h2 className="pc-modal-title">{liveSelectedBook.title}</h2>
              <div className="pc-modal-author">{liveSelectedBook.author || "Unknown Author"}</div>
              
              <div className="pc-modal-meta">
                <div className="pc-meta-chip">Code: {liveSelectedBook.code}</div>
                <div className="pc-meta-chip">{liveSelectedBook.category || UNCATEGORIZED}</div>
                <div className={`pc-meta-chip ${liveSelectedBook.availableCopies > 0 ? "pc-avail" : "pc-out"}`}>
                  {liveSelectedBook.availableCopies > 0
                    ? `${liveSelectedBook.availableCopies} available`
                    : "Currently unavailable"}
                </div>
              </div>

              <div className="pc-modal-actions">
                <button className="pc-action-btn" onClick={(e) => handleLike(e, liveSelectedBook)}>
                  <Heart
                    size={16}
                    fill={likedIds.includes(liveSelectedBook.id) ? "#e11d48" : "none"}
                    color={likedIds.includes(liveSelectedBook.id) ? "#e11d48" : "#7A6F5D"}
                  />
                  {liveSelectedBook.likes || 0} likes
                </button>
                <button
                  className={`pc-action-btn ${wishlistIds.includes(liveSelectedBook.id) ? "on" : ""}`}
                  onClick={(e) => toggleWishlist(e, liveSelectedBook)}
                >
                  <Bookmark size={15} fill={wishlistIds.includes(liveSelectedBook.id) ? "#C9A227" : "none"} />
                  {wishlistIds.includes(liveSelectedBook.id) ? "In Favourites" : "Add Favourite"}
                </button>
                <button className="pc-action-btn" onClick={() => handleShare(liveSelectedBook)}>
                  <Share2 size={15} /> Share
                </button>
              </div>

              <div className="pc-modal-desc">
                {liveSelectedBook.description || "No description available for this book yet."}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState(null);
  const [signInEmail, setSignInEmail] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [pwError, setPwError] = useState("");
  const [signingIn, setSigningIn] = useState(false);

  const [changeNewPw, setChangeNewPw] = useState("");
  const [changeNewPw2, setChangeNewPw2] = useState("");
  const [changeError, setChangeError] = useState("");
  const [changeSuccess, setChangeSuccess] = useState(false);

  const [loading, setLoading] = useState(true);
  const [books, setBooks] = useState([]);
  const [students, setStudents] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [classes, setClasses] = useState(DEFAULT_CLASSES);
  const [newClassName, setNewClassName] = useState("");
  const [editingClassOld, setEditingClassOld] = useState(null);
  const [editClassName, setEditClassName] = useState("");
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [categoryMeta, setCategoryMeta] = useState({});
  const [newCategoryName, setNewCategoryName] = useState("");
  const [editCategoryLabel, setEditCategoryLabel] = useState("");
  const [editCategoryKeywords, setEditCategoryKeywords] = useState("");
  const [editingCategoryOld, setEditingCategoryOld] = useState(null);
  const [editCategoryName, setEditCategoryName] = useState("");

  const [selectedClass, setSelectedClass] = useState("ALL");
  const [homeQuery, setHomeQuery] = useState("");
  const [selectedStudentId, setSelectedStudentId] = useState(null);
  const [sheet, setSheet] = useState(null);
  const [detailStudentId, setDetailStudentId] = useState(null);
  const [detailBookId, setDetailBookId] = useState(null);
  const cardRef = useRef(null);
  const [cardDownloading, setCardDownloading] = useState(false);
  const certRef = useRef(null);
  const [certDownloading, setCertDownloading] = useState(false);
  const [certMonth, setCertMonth] = useState(todayISO().slice(0, 7));
  const [certStudentId, setCertStudentId] = useState("");
  const [promoMap, setPromoMap] = useState({});
  const [promoBusy, setPromoBusy] = useState(false);
  const [promoMsg, setPromoMsg] = useState("");
  const [lastPromotion, setLastPromotion] = useState(null);
  const [printMode, setPrintMode] = useState("students");
  const [printClass, setPrintClass] = useState("ALL");
  const [printBookCategory, setPrintBookCategory] = useState("ALL");
  const [printListCategory, setPrintListCategory] = useState("ALL");

  const [bookQuery, setBookQuery] = useState("");
  const [selectedBook, setSelectedBook] = useState(null);
  const [issueStudentQuery, setIssueStudentQuery] = useState("");
  const [days, setDays] = useState(14);
  const [lastIssued, setLastIssued] = useState(null);

  const [returnQuery, setReturnQuery] = useState("");
  const [justReturnedId, setJustReturnedId] = useState(null);

  const [bookForm, setBookForm] = useState({ title: "", author: "", code: "", copies: "1", category: "", coverUrl: "", description: "" });
  const [catalogQuery, setCatalogQuery] = useState("");
  const [editingBookId, setEditingBookId] = useState(null);
  const [editBookForm, setEditBookForm] = useState({ title: "", author: "", copies: "1", category: "", coverUrl: "", description: "" });

  const [studentForm, setStudentForm] = useState({ name: "", className: "CLASS-1", roll: "", phone: "" });
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [editForm, setEditForm] = useState({ name: "", className: "", roll: "", phone: "" });
  const [bulkClass, setBulkClass] = useState("CLASS-1");
  const [bulkBooksText, setBulkBooksText] = useState("");
  const [bookMsg, setBookMsg] = useState(null);
  const [bookBusy, setBookBusy] = useState(false);
  const [bulkBusy, setBulkBusy] = useState(false);
  const [bulkProgress, setBulkProgress] = useState("");
  const [bulkResult, setBulkResult] = useState(null);
  const [bulkBookCategory, setBulkBookCategory] = useState("");
  const [bulkNames, setBulkNames] = useState("");
  const [bulkStartRoll, setBulkStartRoll] = useState("");
  const [studentListQuery, setStudentListQuery] = useState("");

  const [scannerTarget, setScannerTarget] = useState(null);
  const [scanFeedback, setScanFeedback] = useState(null);
  const [isDesktop, setIsDesktop] = useState(() => typeof window !== "undefined" && window.innerWidth >= 1024);
  const [desktopForceCamera, setDesktopForceCamera] = useState(false);
  const scanLockRef = useRef(false);

  const [showSearchResults, setShowSearchResults] = useState(false);
  const searchWrapRef = useRef(null);

  const [appSettings, setAppSettings] = useState(SETTINGS_DEFAULTS);
  const [settingsDraft, setSettingsDraft] = useState(SETTINGS_DEFAULTS);
  const [settingsSaving, setSettingsSaving] = useState(false);
  const [settingsSavedMsg, setSettingsSavedMsg] = useState("");
  const [settingsTab, setSettingsTab] = useState("library");

  useEffect(() => {
    const onResize = () => setIsDesktop(window.innerWidth >= 1024);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) setShowSearchResults(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => { document.removeEventListener("mousedown", handler); document.removeEventListener("touchstart", handler); };
  }, []);

  async function handleSignIn(e) {
    e.preventDefault();
    setPwError(""); setSigningIn(true);
    try {
      await signInWithEmailAndPassword(auth, signInEmail.trim(), signInPassword);
      setSignInPassword("");
    } catch { setPwError("Incorrect email or password."); }
    setSigningIn(false);
  }
  async function handleSignOut() { try { await signOut(auth); } catch {} }
  async function handleChangePassword(e) {
    e.preventDefault();
    setChangeError("");
    if (!changeNewPw.trim()) { setChangeError("Enter a new password."); return; }
    if (changeNewPw !== changeNewPw2) { setChangeError("New passwords don't match."); return; }
    try {
      await updatePassword(auth.currentUser, changeNewPw);
      setChangeNewPw(""); setChangeNewPw2(""); setChangeSuccess(true);
    } catch (err) {
      if (err?.code === "auth/requires-recent-login") setChangeError("For security, please sign out and sign in again before changing your password.");
      else setChangeError("Couldn't update password. Try again.");
    }
  }

  async function saveSettings() {
    setSettingsSaving(true); setSettingsSavedMsg("");
    try {
      await setDoc(doc(db, "settings", "app"), settingsDraft, { merge: true });
      setAppSettings(settingsDraft);
      setSettingsSavedMsg("✅ Settings saved.");
      setTimeout(() => setSettingsSavedMsg(""), 2500);
    } catch (e) { setSettingsSavedMsg("❌ Couldn't save. Check your connection."); }
    setSettingsSaving(false);
  }

  function downloadCSV(filename, rows) {
    const csv = rows.map((r) => r.map((cell) => {
        const s = String(cell ?? "");
        return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
      }).join(",")).join("\n");
    const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url; link.download = filename; link.click();
    URL.revokeObjectURL(url);
  }
  function exportBooksCSV() {
    const rows = [["Code", "Title", "Author", "Category", "Total", "Available"]];
    books.forEach((b) => rows.push([b.code, b.title, b.author || "", b.category || "", b.totalCopies, b.availableCopies]));
    downloadCSV(`books_${todayISO()}.csv`, rows);
  }
  function exportStudentsCSV() {
    const rows = [["Name", "Class", "Roll", "Phone", "Books held"]];
    students.forEach((s) => rows.push([s.name, s.className || "", s.roll || "", s.phone || "", studentActiveTx(s.id).length]));
    downloadCSV(`students_${todayISO()}.csv`, rows);
  }
  function exportTransactionsCSV() {
    const rows = [["Book", "Code", "Student", "Class", "Issued", "Due", "Returned", "Status"]];
    transactions.forEach((t) => {
      const book = bookById(t.bookId); const st = studentById(t.studentId);
      rows.push([ book?.title || "", book?.code || "", st?.name || "", st?.className || "", t.issueDate, t.dueDate, t.returnDate || "", t.returnDate ? "Returned" : (t.dueDate < todayISO() ? "Overdue" : "Out") ]);
    });
    downloadCSV(`transactions_${todayISO()}.csv`, rows);
  }

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => { setUser(u); setAuthReady(true); });
    return unsub;
  }, []);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    const unsubs = [];

    unsubs.push(onSnapshot(doc(db, "settings", "classes"), async (snap) => {
      const list = snap.exists() ? snap.data().list : null;
      if (Array.isArray(list) && list.length > 0) setClasses(list);
      else { setClasses(DEFAULT_CLASSES); try { await setDoc(doc(db, "settings", "classes"), { list: DEFAULT_CLASSES }); } catch {} }
    }));
    unsubs.push(onSnapshot(doc(db, "settings", "bookCategories"), async (snap) => {
      const data = snap.exists() ? snap.data() : null;
      const list = data ? data.list : null;
      const meta = data && data.meta && typeof data.meta === "object" ? data.meta : {};
      setCategoryMeta(meta);
      if (Array.isArray(list) && list.length > 0) setCategories(list.map(String));
      else {
        setCategories(DEFAULT_CATEGORIES);
        // Seed defaults ONLY when the server confirms the document truly doesn't exist.
        // (A cached/offline "missing" snapshot must never overwrite real categories.)
        if (!snap.exists() && !snap.metadata.fromCache) {
          try { await setDoc(doc(db, "settings", "bookCategories"), { list: DEFAULT_CATEGORIES, meta: {} }); } catch {}
        }
      }
    }, (err) => { console.error("bookCategories listener:", err); }));
    unsubs.push(onSnapshot(doc(db, "settings", "app"), (snap) => {
      if (snap.exists()) { const merged = { ...SETTINGS_DEFAULTS, ...snap.data() }; setAppSettings(merged); setSettingsDraft(merged); }
    }));
    
    unsubs.push(onSnapshot(collection(db, "books"), async (qsnap) => {
      if (qsnap.empty) {
        for (const b of [...SEED_BOOKS, ...NMMI_SEED_BOOKS]) {
          try {
            await setDoc(doc(db, "books", b.code), {
              title: b.title, author: b.author, code: b.code, totalCopies: 1, availableCopies: 1,
              category: inferCategoryFromCode(b.code) || "", coverUrl: "", description: "", likes: 0
            });
          } catch {}
        }
      } else {
        setBooks(qsnap.docs.map((d) => ({ id: d.id, ...d.data() })));
        for (const d of qsnap.docs) {
          const data = d.data();
          if (!data.category) {
            const inferred = inferCategoryFromCode(d.id);
            if (inferred) { try { await updateDoc(doc(db, "books", d.id), { category: inferred }); } catch {} }
          }
        }
      }
    }));
    
    unsubs.push(onSnapshot(collection(db, "students"), async (qsnap) => {
      if (qsnap.empty) {
        for (const s of SEED_STUDENTS) { try { await addDoc(collection(db, "students"), { name: s.name, className: s.className, roll: s.roll }); } catch {} }
      } else setStudents(qsnap.docs.map((d) => ({ id: d.id, ...d.data() })));
    }));

    const tq = query(collection(db, "transactions"), limit(500));
    unsubs.push(onSnapshot(tq, (qsnap) => { 
      setTransactions(qsnap.docs.map((d) => ({ id: d.id, ...d.data() }))); 
    }));
    
    unsubs.push(onSnapshot(doc(db, "settings", "lastPromotion"), (snap) => { setLastPromotion(snap.exists() ? snap.data() : null); }));

    setLoading(false);
    return () => unsubs.forEach((u) => u && u());
  }, [user]);

  useEffect(() => {
    if (!isDesktop || !scannerTarget || desktopForceCamera) return;
    let buffer = "", lastKeyTime = 0, resetTimer = null;
    const onKeyDown = (e) => {
      if (e.ctrlKey || e.altKey || e.metaKey) return;
      if (e.key === "Enter") {
        if (buffer.length > 0) {
          e.preventDefault(); const code = buffer.trim(); buffer = "";
          if (code && !scanLockRef.current) { scanLockRef.current = true; handleScanResult(code); setTimeout(() => { scanLockRef.current = false; }, 900); }
        }
        return;
      }
      if (e.key.length === 1) {
        const now = Date.now(); if (now - lastKeyTime > 100) buffer = "";
        lastKeyTime = now; buffer += e.key;
        clearTimeout(resetTimer); resetTimer = setTimeout(() => { buffer = ""; }, 1500);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => { document.removeEventListener("keydown", onKeyDown); clearTimeout(resetTimer); };
  }, [isDesktop, scannerTarget, desktopForceCamera]);

  const activeTx = useMemo(() => transactions.filter((t) => !t.returnDate), [transactions]);
  const overdueTx = useMemo(() => activeTx.filter((t) => t.dueDate < todayISO()), [activeTx]);
  const totalCopies = useMemo(() => books.reduce((s, b) => s + b.totalCopies, 0), [books]);
  const availableCopies = useMemo(() => books.reduce((s, b) => s + b.availableCopies, 0), [books]);

  function bookById(id) { return books.find((b) => b.id === id); }
  function studentById(id) { return students.find((s) => s.id === id); }
  function studentActiveTx(id) { return activeTx.filter((t) => t.studentId === id); }
  function studentHasOverdue(id) { return overdueTx.some((t) => t.studentId === id); }

  async function addClass(e) {
    e.preventDefault(); const name = newClassName.trim(); if (!name) return;
    if (classes.some((c) => c.toLowerCase() === name.toLowerCase())) { setNewClassName(""); return; }
    try { await setDoc(doc(db, "settings", "classes"), { list: [...classes, name] }); } catch {}
    setNewClassName("");
  }
  function startEditClass(n) { setEditingClassOld(n); setEditClassName(n); }
  function cancelEditClass() { setEditingClassOld(null); }
  async function saveEditClass(e) {
    e.preventDefault(); const oldName = editingClassOld, newName = editClassName.trim();
    if (!newName || newName === oldName) { setEditingClassOld(null); return; }
    if (classes.some((c) => c !== oldName && c.toLowerCase() === newName.toLowerCase())) return;
    try {
      await setDoc(doc(db, "settings", "classes"), { list: classes.map((c) => (c === oldName ? newName : c)) });
      const q = query(collection(db, "students"), where("className", "==", oldName));
      const snap = await getDocs(q);
      for (const d of snap.docs) { try { await updateDoc(doc(db, "students", d.id), { className: newName }); } catch {} }
    } catch {}
    setEditingClassOld(null);
  }
  async function deleteClass(name) {
    const count = students.filter((s) => s.className === name).length;
    if (!window.confirm(count > 0 ? `${count} student(s) are in "${name}". Remove the class anyway?` : `Remove class "${name}"?`)) return;
    try { await setDoc(doc(db, "settings", "classes"), { list: classes.filter((c) => c !== name) }); } catch {}
  }
  async function saveCategoryDoc(list, meta) {
    await setDoc(doc(db, "settings", "bookCategories"), { list, meta: meta || {} });
  }

  // Category codes that books use but that are missing from the saved list
  function missingCategoriesFromBooks() {
    const have = new Set(categories.map((c) => c.toLowerCase()));
    const found = new Map();
    books.forEach((b) => {
      const c = (b.category || "").trim();
      if (c && c !== UNCATEGORIZED && !have.has(c.toLowerCase()) && !found.has(c.toLowerCase())) found.set(c.toLowerCase(), c);
    });
    return [...found.values()].sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
  }
  async function restoreCategoriesFromBooks() {
    const missing = missingCategoriesFromBooks();
    if (missing.length === 0) return;
    try {
      const nextList = [...categories, ...missing];
      const nextMeta = { ...categoryMeta };
      missing.forEach((c) => { if (!nextMeta[c]) nextMeta[c] = { label: "", keywords: "" }; });
      await saveCategoryDoc(nextList, nextMeta);
      setCategories(nextList);
      setCategoryMeta(nextMeta);
    } catch (err) {
      console.error(err);
      alert("Couldn't restore categories: " + firebaseErrorText(err));
    }
  }

  async function addCategory(e) {
    e.preventDefault();
    const name = newCategoryName.trim();
    if (!name) return;
    if (categories.some((c) => c.toLowerCase() === name.toLowerCase())) {
      alert("Category already exists.");
      setNewCategoryName("");
      return;
    }
    try {
      const nextList = [...categories, name];
      const nextMeta = { ...categoryMeta, [name]: { label: "", keywords: "" } };
      await saveCategoryDoc(nextList, nextMeta);
      setCategories(nextList);
      setCategoryMeta(nextMeta);
      setNewCategoryName("");
    } catch (err) {
      console.error(err);
      alert("Couldn't add category.");
    }
  }

  function startEditCategory(n) {
    setEditingCategoryOld(n);
    setEditCategoryName(n);
    const m = categoryMeta[n] || {};
    setEditCategoryLabel(m.label || "");
    setEditCategoryKeywords(m.keywords || "");
  }
  function cancelEditCategory() { setEditingCategoryOld(null); }

  async function saveEditCategory(e) {
    e.preventDefault();
    const oldName = editingCategoryOld;
    const newName = editCategoryName.trim();
    if (!newName) return;
    if (newName !== oldName && categories.some((c) => c !== oldName && c.toLowerCase() === newName.toLowerCase())) {
      alert("Category code already exists.");
      return;
    }
    try {
      const nextList = categories.map((c) => (c === oldName ? newName : c));
      const nextMeta = { ...categoryMeta };
      const entry = { label: editCategoryLabel.trim(), keywords: editCategoryKeywords.trim() };
      if (newName !== oldName) {
        delete nextMeta[oldName];
        nextMeta[newName] = entry;
        const q = query(collection(db, "books"), where("category", "==", oldName));
        const snap = await getDocs(q);
        for (const d of snap.docs) {
          try { await updateDoc(doc(db, "books", d.id), { category: newName }); } catch {}
        }
      } else {
        nextMeta[newName] = entry;
      }
      await saveCategoryDoc(nextList, nextMeta);
      setCategories(nextList);
      setCategoryMeta(nextMeta);
      setEditingCategoryOld(null);
    } catch (err) {
      console.error(err);
      alert("Couldn't save category.");
    }
  }

  async function deleteCategory(name) {
    const inCategory = books.filter((b) => (b.category || "") === name);
    const count = inCategory.length;
    if (count > 0) {
      if (!window.confirm(`Delete section "${name}" AND all ${count} book(s)? This cannot be undone.`)) return;
    } else {
      if (!window.confirm(`Remove empty category "${name}"?`)) return;
    }
    try {
      if (count > 0) {
        for (let i = 0; i < inCategory.length; i += 400) {
          const chunk = inCategory.slice(i, i + 400);
          const batch = writeBatch(db);
          chunk.forEach((b) => batch.delete(doc(db, "books", b.id)));
          await batch.commit();
        }
      }
      const nextList = categories.filter((c) => c !== name);
      const nextMeta = { ...categoryMeta };
      delete nextMeta[name];
      await saveCategoryDoc(nextList, nextMeta);
      setCategories(nextList);
      setCategoryMeta(nextMeta);
    } catch (err) {
      console.error(err);
      alert("Couldn't delete category.");
    }
  }

  async function addBook(e) {
    e.preventDefault();
    if (bookBusy) return;
    const title = bookForm.title.trim();
    const code = sanitizeBookCode(bookForm.code);
    if (!title || !code) { setBookMsg({ type: "err", text: "Title and Code are required." }); return; }
    if (books.some((b) => b.id === code)) {
      setBookMsg({ type: "err", text: `Code ${code} already exists (${books.find((b) => b.id === code).title}). Use a different code, or edit that book.` });
      return;
    }
    const copies = Math.max(1, parseInt(bookForm.copies) || 1);
    setBookBusy(true); setBookMsg(null);
    try {
      await setDoc(doc(db, "books", code), {
        title, author: bookForm.author.trim(), code,
        totalCopies: copies, availableCopies: copies,
        category: bookForm.category || inferCategoryFromCode(code) || "",
        coverUrl: bookForm.coverUrl || "", description: bookForm.description || "", likes: 0
      });
      setBookMsg({ type: "ok", text: `\u2713 Added: ${title} (${code})` });
      setBookForm({ title: "", author: "", code: "", copies: "1", category: bookForm.category, coverUrl: "", description: "" });
    } catch (err) {
      console.error(err);
      setBookMsg({ type: "err", text: "Couldn't add book: " + firebaseErrorText(err) });
    }
    setBookBusy(false);
  }

  function startEditBook(b) {
    setEditingBookId(b.id);
    setEditBookForm({
      title: b.title, author: b.author || "", copies: String(b.totalCopies), category: b.category || "",
      coverUrl: b.coverUrl || "", description: b.description || ""
    });
  }
  function cancelEditBook() { setEditingBookId(null); }

  async function saveEditBook(e) {
    e.preventDefault();
    if (!editBookForm.title.trim()) return;
    const book = books.find((b) => b.id === editingBookId);
    if (!book) return;
    const newTotal = Math.max(1, parseInt(editBookForm.copies) || 1);
    const newAvailable = Math.max(0, newTotal - (book.totalCopies - book.availableCopies));
    try {
      await updateDoc(doc(db, "books", editingBookId), {
        title: editBookForm.title.trim(), author: editBookForm.author.trim(),
        totalCopies: newTotal, availableCopies: newAvailable, category: editBookForm.category || "",
        coverUrl: editBookForm.coverUrl || "", description: editBookForm.description || ""
      });
    } catch {}
    setEditingBookId(null);
  }

  async function deleteBook(book) {
    const activeCount = transactions.filter((t) => t.bookId === book.id && !t.returnDate).length;
    if (activeCount > 0) { alert(`"${book.title}" is currently issued to ${activeCount} student(s). Get it returned first, then remove it.`); return; }
    if (!window.confirm(`Remove "${book.title}" (${book.code}) from the catalog?`)) return;
    try { await deleteDoc(doc(db, "books", book.id)); } catch {}
  }
  async function addStudent(e) {
    e.preventDefault();
    if (!studentForm.name.trim() || !studentForm.roll.trim()) return;
    try {
      await addDoc(collection(db, "students"), {
        name: studentForm.name.trim(), className: studentForm.className,
        roll: studentForm.roll.trim(), phone: studentForm.phone.trim(),
      });
    } catch {}
    setStudentForm({ name: "", className: studentForm.className, roll: "", phone: "" });
  }
  function startEditStudent(s) {
    setEditingStudentId(s.id); setEditForm({ name: s.name, className: s.className, roll: s.roll, phone: s.phone || "" });
  }
  function cancelEditStudent() { setEditingStudentId(null); }
  async function saveEditStudent(e) {
    e.preventDefault();
    if (!editForm.name.trim()) return;
    try {
      await updateDoc(doc(db, "students", editingStudentId), {
        name: editForm.name.trim(), className: editForm.className,
        roll: editForm.roll.trim(), phone: editForm.phone.trim(),
      });
    } catch {}
    setEditingStudentId(null);
  }
  async function deleteStudent(student) {
    const activeCount = studentActiveTx(student.id).length;
    if (activeCount > 0) { alert(`${student.name} currently has ${activeCount} book(s) checked out. Get them returned first, then remove.`); return; }
    if (!window.confirm(`Remove ${student.name} from the app?`)) return;
    try { await deleteDoc(doc(db, "students", student.id)); } catch {}
    if (detailStudentId === student.id) setSheet(null);
    if (selectedStudentId === student.id) setSelectedStudentId(null);
  }
  async function handlePhotoUpload(e, student) {
    const file = e.target.files && e.target.files[0];
    e.target.value = ""; if (!file) return;
    setPhotoError(""); setPhotoUploading(true);
    try {
      const dataUrl = await resizeImageToDataURL(file);
      await updateDoc(doc(db, "students", student.id), { photoUrl: dataUrl });
    } catch { setPhotoError("Couldn't use that photo. Try a different image."); }
    setPhotoUploading(false);
  }
  async function handleRemovePhoto(student) {
    if (!student.photoUrl) return;
    try { await updateDoc(doc(db, "students", student.id), { photoUrl: null }); } catch {}
  }
  async function addStudentsBulk(e) {
    e.preventDefault();
    let lines = bulkNames.split("\n").map((n) => n.trim()).filter(Boolean);
    if (lines.length === 0) return;
    if (/^name\s*,/i.test(lines[0])) lines = lines.slice(1);
    const startNum = parseInt(bulkStartRoll);
    const hasStart = !isNaN(startNum);
    let autoIdx = 0;
    for (const line of lines) {
      const parts = line.split(",").map((p) => p.trim());
      const name = parts[0]; if (!name) continue;
      const className = parts[1] || bulkClass;
      const roll = parts[2] || (hasStart ? String(startNum + autoIdx) : "");
      const phone = parts[3] || "";
      autoIdx++;
      try { await addDoc(collection(db, "students"), { name, className, roll, phone }); } catch {}
    }
    setBulkNames(""); setBulkStartRoll("");
  }
  async function addBooksBulk(e) {
    e.preventDefault();
    if (bulkBusy) return;
    let lines = bulkBooksText.split("\n").map((l) => l.trim()).filter(Boolean);
    if (lines.length === 0) return;
    if (/^code\s*[,\t]/i.test(lines[0])) lines = lines.slice(1);

    const existing = new Set(books.map((b) => b.id));
    const seen = new Set();
    const toAdd = [];
    const skipped = []; // { line, text, reason }
    lines.forEach((line, i) => {
      // Pasting from Excel/Sheets gives TAB-separated cells; otherwise use commas
      const parts = (line.includes("\t") ? line.split("\t") : line.split(",")).map((p) => p.trim());
      const code = sanitizeBookCode(parts[0]);
      const title = parts[1];
      if (!code || !title) { skipped.push({ n: i + 1, text: line, reason: "code or title missing" }); return; }
      if (existing.has(code)) { skipped.push({ n: i + 1, text: code, reason: "already in catalog" }); return; }
      if (seen.has(code)) { skipped.push({ n: i + 1, text: code, reason: "repeated in this paste" }); return; }
      seen.add(code);
      const copies = Math.max(1, parseInt(parts[3]) || 1);
      toAdd.push({
        code, title, author: parts[2] || "", totalCopies: copies, availableCopies: copies,
        category: parts[4] || bulkBookCategory || inferCategoryFromCode(code) || "",
        coverUrl: "", description: "", likes: 0
      });
    });

    setBulkBusy(true); setBulkResult(null);
    let added = 0, failure = "";
    try {
      for (let i = 0; i < toAdd.length; i += 400) {
        setBulkProgress(`Adding ${Math.min(i + 400, toAdd.length)} / ${toAdd.length} \u2026`);
        const batch = writeBatch(db);
        toAdd.slice(i, i + 400).forEach((b) => batch.set(doc(db, "books", b.code), b));
        await batch.commit();
        added += Math.min(400, toAdd.length - i);
      }
    } catch (err) {
      console.error(err);
      failure = firebaseErrorText(err);
    }
    setBulkProgress("");
    setBulkBusy(false);
    setBulkResult({ added, total: toAdd.length, skipped, failure });
    if (!failure && skipped.length === 0) setBulkBooksText("");
  }
  async function issueBook() {
    if (!selectedStudentId || !selectedBook || selectedBook.availableCopies < 1) return;
    const maxBooks = appSettings.maxBooksPerStudent || 0;
    if (maxBooks > 0) {
      const held = studentActiveTx(selectedStudentId).length;
      if (held >= maxBooks) {
        const st = studentById(selectedStudentId);
        alert(`${st?.name || "This student"} already has ${held} book(s) — the limit is ${maxBooks}.`);
        return;
      }
    }
    const issueDate = todayISO();
    const loanDays = appSettings.defaultLoanDays || 14;
    const dueDate = addDays(issueDate, Math.max(1, parseInt(days) || loanDays));
    try {
      await addDoc(collection(db, "transactions"), { bookId: selectedBook.id, studentId: selectedStudentId, issueDate, dueDate, returnDate: null });
      await updateDoc(doc(db, "books", selectedBook.id), { availableCopies: selectedBook.availableCopies - 1 });
    } catch {}
    const st = studentById(selectedStudentId);
    setLastIssued({ bookTitle: selectedBook.title, studentName: st ? st.name : "", dueDate });
    setSelectedBook(null); setBookQuery("");
  }
  async function returnBook(txId) {
    const tx = transactions.find((t) => t.id === txId); if (!tx) return;
    const book = bookById(tx.bookId);
    try {
      await updateDoc(doc(db, "transactions", txId), { returnDate: todayISO() });
      if (book) { await updateDoc(doc(db, "books", tx.bookId), { availableCopies: Math.min(book.totalCopies, book.availableCopies + 1) }); }
    } catch {}
    setJustReturnedId(txId);
    setTimeout(() => setJustReturnedId((cur) => (cur === txId ? null : cur)), 1500);
  }

  const bookMatchForSearch = useMemo(() => {
    const q = normCode(homeQuery); if (!q) return null;
    return books.find((b) => normCode(b.code) === q || normCode(b.code).includes(q)) || null;
  }, [homeQuery, books]);

  const searchStudentMatches = useMemo(() => {
    const q = homeQuery.trim().toLowerCase(); if (!q) return [];
    return students.filter((s) => s.name.toLowerCase().includes(q) || (s.roll || "").toLowerCase().includes(q)).slice(0, 5);
  }, [homeQuery, students]);

  const searchBookMatches = useMemo(() => {
    const q = homeQuery.trim().toLowerCase(); if (!q) return [];
    return books.filter((b) => (b.title || "").toLowerCase().includes(q) || (b.author || "").toLowerCase().includes(q) || normCode(b.code).includes(normCode(q))).slice(0, 5);
  }, [homeQuery, books]);

  const filteredStudents = useMemo(() => {
    let list = students;
    if (selectedClass !== "ALL") list = list.filter((s) => s.className === selectedClass);
    const q = homeQuery.trim().toLowerCase();
    if (q) list = list.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
    return list;
  }, [students, selectedClass, homeQuery]);

  const issueBookMatches = useMemo(() => {
    const q = bookQuery.trim().toLowerCase(); if (!q) return books.slice(0, 6);
    return books.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || normCode(b.code).includes(normCode(q))).slice(0, 6);
  }, [bookQuery, books]);

  const issueStudentMatches = useMemo(() => {
    const q = issueStudentQuery.trim().toLowerCase(); if (!q) return students.slice(0, 6);
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q)).slice(0, 6);
  }, [issueStudentQuery, students]);

  const returnSearchMatches = useMemo(() => {
    const q = returnQuery.trim().toLowerCase();
    const list = activeTx.map((t) => ({ tx: t, book: bookById(t.bookId), student: studentById(t.studentId) })).filter((r) => r.book && r.student);
    if (!q) return list.sort((a, b) => (a.tx.dueDate < b.tx.dueDate ? -1 : 1));
    return list.filter((r) => r.book.title.toLowerCase().includes(q) || r.student.name.toLowerCase().includes(q) || r.book.code.toLowerCase().includes(q)).sort((a, b) => (a.tx.dueDate < b.tx.dueDate ? -1 : 1));
  }, [returnQuery, activeTx, books, students]);

  const catalogMatches = useMemo(() => {
    const q = catalogQuery.trim().toLowerCase(); if (!q) return books;
    return books.filter((b) => b.title.toLowerCase().includes(q) || b.author.toLowerCase().includes(q) || normCode(b.code).includes(normCode(q)));
  }, [catalogQuery, books]);

  const catalogGrouped = useMemo(() => {
    const groups = {};
    catalogMatches.forEach((b) => {
      const cat = b.category && b.category.trim() ? b.category : UNCATEGORIZED;
      (groups[cat] = groups[cat] || []).push(b);
    });
    const ordered = [];
    categories.forEach((c) => { if (groups[c]) { ordered.push([c, groups[c]]); delete groups[c]; } });
    Object.keys(groups).sort().forEach((c) => ordered.push([c, groups[c]]));
    return ordered;
  }, [catalogMatches, categories]);

  const monthlyTopReaders = useMemo(() => {
    if (!certMonth) return [];
    const counts = {};
    transactions.forEach((t) => { if (t.issueDate && t.issueDate.startsWith(certMonth)) counts[t.studentId] = (counts[t.studentId] || 0) + 1; });
    return Object.entries(counts).map(([studentId, count]) => ({ student: studentById(studentId), count })).filter((x) => x.student).sort((a, b) => b.count - a.count);
  }, [certMonth, transactions, students]);

  const certStudent = certStudentId ? studentById(certStudentId) : (monthlyTopReaders[0] ? monthlyTopReaders[0].student : null);
  const certCount = certStudent ? (monthlyTopReaders.find((x) => x.student.id === certStudent.id) || { count: 0 }).count : 0;

      const dashboardStats = useMemo(() => {
    const bookCounts = {}; const studentCounts = {};
    transactions.forEach((t) => { bookCounts[t.bookId] = (bookCounts[t.bookId] || 0) + 1; studentCounts[t.studentId] = (studentCounts[t.studentId] || 0) + 1; });
    const mostBorrowed = books.map((b) => ({ book: b, count: bookCounts[b.id] || 0 })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
    const neverBorrowed = books.filter((b) => !bookCounts[b.id]);
    const topReaders = students.map((s) => ({ student: s, count: studentCounts[s.id] || 0 })).filter((x) => x.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);
    const classCounts = {};
    students.forEach((s) => {
      const cls = s.className && s.className.trim() ? s.className : "Unassigned";
      classCounts[cls] = (classCounts[cls] || 0) + (studentCounts[s.id] || 0);
    });
    const topClasses = Object.entries(classCounts).filter(([, count]) => count > 0).sort((a, b) => b[1] - a[1]).slice(0, 5);
    return { mostBorrowed, neverBorrowed, topReaders, topClasses };
  }, [books, students, transactions]);

  const overdueList = useMemo(() => {
    return overdueTx.map((t) => ({ tx: t, book: bookById(t.bookId), student: studentById(t.studentId) })).filter((r) => r.book && r.student).sort((a, b) => (a.tx.dueDate < b.tx.dueDate ? -1 : 1));
  }, [overdueTx, books, students]);

  const selectedStudent = selectedStudentId ? studentById(selectedStudentId) : null;

  function openIssue() { setIssueStudentQuery(""); setBookQuery(""); setSelectedBook(null); setLastIssued(null); setDays(appSettings.defaultLoanDays || 14); setSheet("issue"); }
  function openReturn() { setReturnQuery(""); setSheet("return"); }
  function openScanner(target) { setDesktopForceCamera(false); setScannerTarget(target); }

  function handleScanResult(text) {
    const val = (text || "").trim(); const bookCode = parseBookQrValue(val);
    let feedback = { type: "error", message: "Not found" };

    if (scannerTarget === "home") {
      const studentMatch = students.find((s) => s.roll.toLowerCase() === val.toLowerCase());
      const bookMatch = books.find((b) => normCode(b.code) === normCode(bookCode));
      if (studentMatch) { feedback = { type: "success" }; setHomeQuery(""); openStudentDetail(studentMatch.id); }
      else if (bookMatch) { feedback = { type: "success" }; setHomeQuery(bookMatch.code); setDetailBookId(bookMatch.id); setSheet("bookDetail"); }
      else setHomeQuery(val);
    } else if (scannerTarget === "issueBook") {
      setBookQuery(bookCode);
      const match = books.find((b) => normCode(b.code) === normCode(bookCode));
      if (match && match.availableCopies > 0) { setSelectedBook(match); feedback = { type: "success" }; }
      else if (match) feedback = { type: "warning", message: "Already issued" };
    } else if (scannerTarget === "issueStudent") {
      setIssueStudentQuery(val);
      const match = students.find((s) => s.roll.toLowerCase() === val.toLowerCase());
      if (match) { setSelectedStudentId(match.id); feedback = { type: "success" }; }
    } else if (scannerTarget === "return") {
      setReturnQuery(bookCode);
      const hasMatch = books.some((b) => normCode(b.code) === normCode(bookCode)) || students.some((s) => s.roll.toLowerCase() === val.toLowerCase() || s.name.toLowerCase().includes(val.toLowerCase()));
      if (hasMatch) feedback = { type: "success" };
    }
    playScanSound(feedback.type); setScanFeedback(feedback);
    setTimeout(() => { setScanFeedback(null); setScannerTarget(null); }, feedback.type === "success" ? 450 : 750);
  }

  function openPromotion() { const m = {}; classes.forEach((c, i) => { m[c] = classes[i + 1] || ""; }); setPromoMap(m); setPromoMsg(""); setSheet("promotion"); }
  async function applyPromotion() {
    const moves = [];
    students.forEach((s) => { if (!s.className || !(s.className in promoMap)) return; const to = promoMap[s.className]; if (to !== s.className) moves.push({ id: s.id, from: s.className, to }); });
    if (moves.length === 0) { setPromoMsg("No student will change class."); return; }
    if (!window.confirm(`Move ${moves.length} students to their new classes?`)) return;
    setPromoBusy(true); setPromoMsg("");
    try {
      for (let i = 0; i < moves.length; i += 400) {
        const batch = writeBatch(db);
        moves.slice(i, i + 400).forEach((m) => batch.update(doc(db, "students", m.id), { className: m.to }));
        await batch.commit();
      }
      await setDoc(doc(db, "settings", "lastPromotion"), { date: todayISO(), moves });
      setPromoMsg(`✅ ${moves.length} students moved. You can undo this below.`);
    } catch { setPromoMsg("Couldn't finish — check your internet connection and look at the student list."); }
    setPromoBusy(false);
  }
  async function undoPromotion() {
    if (!lastPromotion || !Array.isArray(lastPromotion.moves)) return;
    const byId = {}; students.forEach((s) => { byId[s.id] = s; });
    const revert = lastPromotion.moves.filter((m) => byId[m.id] && byId[m.id].className === m.to);
    if (revert.length === 0) { setPromoMsg("Nothing to undo — those students were changed again since."); return; }
    if (!window.confirm(`Undo the last promotion? ${revert.length} students go back.`)) return;
    setPromoBusy(true); setPromoMsg("");
    try {
      for (let i = 0; i < revert.length; i += 400) {
        const batch = writeBatch(db);
        revert.slice(i, i + 400).forEach((m) => batch.update(doc(db, "students", m.id), { className: m.from }));
        await batch.commit();
      }
      await deleteDoc(doc(db, "settings", "lastPromotion"));
      setPromoMsg(`↩️ ${revert.length} students moved back.`);
    } catch { setPromoMsg("Couldn't undo — check your internet connection and try again."); }
    setPromoBusy(false);
  }

  function openStudentDetail(id) { setDetailStudentId(id); setSheet("studentDetail"); }
  function openIdCard(id) { setDetailStudentId(id); setSheet("idCard"); }
  function openBookDetail(id) { setDetailBookId(id); setSheet("bookDetail"); }

  async function downloadCard(student) {
    if (!cardRef.current) return;
    setCardDownloading(true);
    try {
      const canvas = await html2canvas(cardRef.current, { scale: 3, backgroundColor: null });
      const link = document.createElement("a");
      link.download = `${student.name.replace(/\s+/g, "_")}_library_card.png`;
      link.href = canvas.toDataURL("image/png"); link.click();
    } catch { alert("Couldn't create the image. Try taking a screenshot instead."); }
    setCardDownloading(false);
  }
  async function downloadCertificate(student, month) {
    if (!certRef.current) return;
    setCertDownloading(true);
    try {
      const canvas = await html2canvas(certRef.current, { scale: 3, backgroundColor: null });
      const link = document.createElement("a");
      link.download = `${student.name.replace(/\s+/g, "_")}_certificate_${month}.png`;
      link.href = canvas.toDataURL("image/png"); link.click();
    } catch { alert("Couldn't create the image. Try taking a screenshot instead."); }
    setCertDownloading(false);
  }
  


  function openAddStudent() {
    const defaultClass = selectedClass !== "ALL" ? selectedClass : classes[0] || "CLASS-1";
    setStudentForm({ name: "", className: defaultClass, roll: "", phone: "" });
    setBulkClass(defaultClass); setBulkNames(""); setBulkStartRoll("");
    setEditingStudentId(null); setStudentListQuery(""); setSheet("addStudent");
  }

  const studentListForManage = useMemo(() => {
    const q = studentListQuery.trim().toLowerCase(); if (!q) return students;
    return students.filter((s) => s.name.toLowerCase().includes(q) || s.roll.toLowerCase().includes(q));
  }, [students, studentListQuery]);

  return (
    <div className={`app ${appSettings.darkMode ? "dark" : ""}`}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Anek+Malayalam:wght@400;500;600;700;800&family=Playfair+Display:wght@700;800&family=Inter:wght@400;500;600;700&family=Noto+Sans+Malayalam:wght@400;500;600;700&family=Noto+Serif+Malayalam:wght@700;800&family=JetBrains+Mono:wght@400;500;600&display=swap');
        :root {
          --navy:#1B4D3E;--navy-deep:#0F3328;--maroon:#8B2E3C;--sky:#C9A227;--gold-soft:#E7C989;
          --green:#2F9E6E;--row-bg:#FBF2D9;--indigo:#2C6E5C;--page-bg:#FDF8ED;--text:#2B2420;
          --text-soft:#7A6F5D;--search-bg:#EFE6D2;--danger:#B5302A;--line:#E8DCC0;
          --shadow-sm:0 1px 3px rgba(43,36,32,0.08),0 1px 2px rgba(43,36,32,0.06);
          --shadow-md:0 4px 12px rgba(27,77,62,0.12),0 2px 4px rgba(27,77,62,0.08);
        }
        * { box-sizing: border-box; }
        html,body { margin:0; padding:0; }
        .app { font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;background:var(--page-bg);color:var(--text);min-height:100vh;max-width:480px;margin:0 auto;padding-bottom:6rem;position:relative;line-height:1.5; }
        .mono { font-family:'JetBrains Mono',monospace; }
        .top-fixed {
          position:sticky;top:0;z-index:20;background-color:var(--page-bg);
          background-image:
            linear-gradient(45deg,rgba(201,162,39,0.07) 25%,transparent 25%),
            linear-gradient(-45deg,rgba(201,162,39,0.07) 25%,transparent 25%),
            linear-gradient(45deg,transparent 75%,rgba(201,162,39,0.07) 75%),
            linear-gradient(-45deg,transparent 75%,rgba(201,162,39,0.07) 75%);
          background-size:26px 26px;background-position:0 0,0 13px,13px -13px,-13px 0;
          padding-top:env(safe-area-inset-top,0px);
          box-shadow:0 2px 8px rgba(27,77,62,0.08);border-bottom:2px solid var(--sky);
        }
        .header { display:flex;align-items:flex-start;justify-content:space-between;padding:1.1rem 1.1rem .7rem; }
        .brand h1 { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:800;font-size:1.5rem;color:var(--navy);margin:0;line-height:1.3; }
        .brand .sub { font-size:.72rem;color:var(--maroon);font-weight:500;margin-top:.15rem;line-height:1.4; }
        .desktop-title { display:none; }
        .desktop-title h1 { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:800;font-size:1.7rem;color:var(--navy);margin:0;line-height:1.3; }
        .desktop-title .sub { font-size:.82rem;color:var(--text-soft);margin-top:.25rem; }
        .sidebar { display:none; }
        .icon-btn { background:transparent;border:none;color:var(--text);cursor:pointer;padding:.3rem;border-radius:6px; }
        .icon-btn:hover { background:#F0F0F0; }
        .icon-btn:focus-visible { outline:2px solid var(--indigo);outline-offset:1px; }
        .search-wrap { margin:0 1.1rem .8rem;position:relative; }
        .search-wrap .icon { position:absolute;left:.8rem;top:50%;transform:translateY(-50%);color:var(--text-soft);z-index:1; }
        .search-wrap input {
          width:100%;background:var(--search-bg);border:none;border-radius:999px;
          padding:.7rem .9rem .7rem 2.3rem;font-size:.92rem;font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;color:var(--text);
          transition:box-shadow .15s ease;
        }
        .search-wrap input:focus-visible { outline:none;box-shadow:0 0 0 2px var(--indigo),var(--shadow-sm); }
        .search-wrap input.with-scan { padding-right:2.7rem; }
        .scan-btn {
          position:absolute;right:.35rem;top:50%;transform:translateY(-50%);
          background:var(--indigo);color:#fff;border:none;border-radius:50%;
          width:30px;height:30px;display:flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;
        }
        .scan-btn:focus-visible { outline:2px solid var(--navy);outline-offset:2px; }
        .scan-row { display:flex;gap:.5rem;align-items:stretch; }
        .scan-row input { flex:1;min-width:0; }
        .scan-btn-inline {
          background:var(--indigo);color:#fff;border:none;border-radius:6px;padding:0 .8rem;
          display:flex;align-items:center;justify-content:center;cursor:pointer;flex:0 0 auto;
        }
        .scan-btn-inline:focus-visible { outline:2px solid var(--navy);outline-offset:2px; }
        .scanner-video-wrap { position:relative;width:100%;aspect-ratio:3/4;background:#000;border-radius:10px;overflow:hidden;margin-bottom:.8rem; }
        .scanner-video { width:100%;height:100%;object-fit:cover;display:block; }
        .scanner-frame { position:absolute;top:20%;left:10%;right:10%;bottom:30%;border:3px solid var(--sky);border-radius:10px;pointer-events:none; }
        .scan-flash { position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:.6rem;z-index:5;animation:scanFlashPop .22s ease-out; }
        .scan-flash-success { background:rgba(31,138,94,.9); }
        .scan-flash-warning { background:rgba(217,149,19,.92); }
        .scan-flash-error { background:rgba(192,57,43,.92); }
        .scan-flash-msg { color:#fff;font-weight:700;font-size:.92rem;text-align:center;padding:0 1.2rem; }
        @keyframes scanFlashPop { 0%{opacity:0;transform:scale(.92);}100%{opacity:1;transform:scale(1);} }
        @media (prefers-reduced-motion:reduce) { .scan-flash { animation:none; } }
        .pulse-icon {
          display:inline-flex;align-items:center;justify-content:center;
          width:110px;height:110px;border-radius:50%;
          background:linear-gradient(135deg,#EAF2FB 0%,#C9DFF5 100%);color:var(--navy);
          animation:pulseRing 1.8s ease-in-out infinite;
        }
        @keyframes pulseRing { 0%,100%{box-shadow:0 0 0 0 rgba(44,110,92,.45);}50%{box-shadow:0 0 0 22px rgba(44,110,92,0);} }
        @media (prefers-reduced-motion:reduce) { .pulse-icon { animation:none; } }
        .scan-feedback-inline { display:flex;flex-direction:column;align-items:center;gap:.6rem;padding:1.4rem .5rem;animation:scanFlashPop .22s ease-out; }
        .scan-feedback-success { color:#1F8A5E; }
        .scan-feedback-warning { color:#D99513; }
        .scan-feedback-error { color:var(--danger); }
        .scan-feedback-msg { font-weight:700;font-size:.92rem; }
        .search-results {
          position:absolute;top:calc(100% + .4rem);left:0;right:0;background:#fff;
          border-radius:12px;box-shadow:0 8px 30px rgba(27,77,62,.2);
          max-height:60vh;overflow-y:auto;z-index:40;padding:.4rem;border:1px solid var(--line);
        }
        .search-section { margin-bottom:.4rem; }
        .search-section:last-child { margin-bottom:0; }
        .search-section-title {
          font-size:.68rem;font-weight:700;color:var(--text-soft);text-transform:uppercase;
          letter-spacing:.05em;padding:.5rem .6rem .3rem;display:flex;align-items:center;gap:.35rem;
        }
        .search-result-item {
          display:flex;align-items:center;gap:.6rem;width:100%;padding:.55rem .6rem;
          border:none;background:transparent;border-radius:8px;cursor:pointer;text-align:left;transition:background .12s ease;
        }
        .search-result-item:hover { background:var(--row-bg); }
        .search-result-item:focus-visible { outline:2px solid var(--indigo);outline-offset:-2px; }
        .sr-title { font-weight:600;font-size:.88rem;color:var(--text);line-height:1.4; }
        .sr-meta { font-size:.72rem;color:var(--text-soft);margin-top:.08rem;line-height:1.4; }
        .sr-icon { width:32px;height:32px;border-radius:8px;background:var(--indigo);color:#fff;display:flex;align-items:center;justify-content:center;flex:0 0 auto; }
        .search-no-results { text-align:center;padding:1.2rem .8rem;color:var(--text-soft);font-size:.86rem; }
        .book-hint { margin:-.2rem 1.1rem .8rem;background:#EAF2FB;border:1px solid #C9DFF5;border-radius:8px;padding:.55rem .75rem;font-size:.8rem;color:var(--navy); }
        .class-row { display:flex;gap:.5rem;overflow-x:auto;margin:0 1.1rem 1rem;padding:.4rem .5rem;border:1px solid var(--line);border-radius:999px;background:#FFF; }
        .class-chip {
          flex:0 0 auto;background:var(--sky);color:#fff;border:none;border-radius:999px;
          padding:.45rem .95rem;font-size:.82rem;font-weight:700;cursor:pointer;white-space:nowrap;opacity:.55;
          transition:opacity .15s ease,box-shadow .15s ease,transform .1s ease;
        }
        .class-chip.active { opacity:1;box-shadow:0 0 0 2px rgba(27,77,62,.25),var(--shadow-sm); }
        .class-chip:active { transform:scale(.95); }
        .class-chip:focus-visible { outline:2px solid var(--navy);outline-offset:2px; }
        .student-list { padding:0 1.1rem;display:flex;flex-direction:column;gap:.5rem; }
        .student-row {
          display:flex;align-items:center;background:var(--row-bg);border-radius:12px;
          padding:.4rem .4rem .4rem .9rem;border:2px solid transparent;width:100%;
          box-shadow:var(--shadow-sm);transition:box-shadow .15s ease,transform .1s ease;
        }
        .student-row:active { transform:scale(.99); }
        .student-row.selected { border-color:var(--indigo);box-shadow:var(--shadow-md); }
        .student-row-main {
          display:flex;align-items:center;gap:.9rem;flex:1;min-width:0;
          background:none;border:none;padding:.4rem 0;margin:0;cursor:pointer;text-align:left;
        }
        .student-row-main:focus-visible { outline:2px solid var(--indigo);outline-offset:2px; }
        .row-view-btn {
          background:none;border:none;color:var(--text-soft);cursor:pointer;
          padding:.5rem;flex:0 0 auto;border-radius:50%;display:flex;
        }
        .row-view-btn:hover { background:rgba(0,0,0,.06);color:var(--navy); }
        .row-view-btn:focus-visible { outline:2px solid var(--indigo);outline-offset:2px; }
        .avatar {
          width:42px;height:42px;border-radius:50%;background:var(--green);flex:0 0 auto;position:relative;
          display:flex;align-items:center;justify-content:center;color:#fff;font-weight:700;
          box-shadow:0 0 0 3px #FAF6EC,0 0 0 4px var(--line),var(--shadow-sm);
        }
        .avatar .dot-badge { position:absolute;top:-3px;right:-3px;width:12px;height:12px;border-radius:50%;background:var(--danger);border:2px solid #fff; }
        .avatar .check-badge { position:absolute;bottom:-2px;right:-2px;width:16px;height:16px;border-radius:50%;background:var(--indigo);display:flex;align-items:center;justify-content:center;border:2px solid #fff; }
        .avatar-img { width:100%;height:100%;object-fit:cover;display:block;border-radius:50%; }
        .avatar-letter { line-height:1;user-select:none; }
        .student-name { font-size:1.02rem;font-weight:600;color:var(--text);line-height:1.4; }
        .student-meta { font-size:.76rem;color:var(--text-soft);margin-top:.1rem;line-height:1.4; }
        .empty { text-align:center;padding:2.2rem 1rem;color:var(--text-soft);font-size:.9rem; }
        .bottom-bar {
          position:fixed;bottom:1rem;left:50%;transform:translateX(-50%);
          width:calc(100% - 2.2rem);max-width:440px;background:#fff;border-radius:999px;
          box-shadow:0 6px 18px rgba(0,0,0,.15);display:flex;justify-content:space-around;
          padding:.6rem .5rem;z-index:15;
        }
        .bottom-item { display:flex;flex-direction:column;align-items:center;gap:.3rem;background:transparent;border:none;cursor:pointer;color:var(--text); }
        .bottom-item:focus-visible { outline:2px solid var(--indigo);outline-offset:2px;border-radius:8px; }
        .bottom-dot {
          width:34px;height:34px;border-radius:50%;background:var(--indigo);color:#fff;
          display:flex;align-items:center;justify-content:center;box-shadow:var(--shadow-sm);
          transition:transform .12s ease,box-shadow .15s ease;
        }
        .bottom-item:active .bottom-dot { transform:scale(.88); }
        .bottom-item .label { font-size:.68rem;font-weight:700;letter-spacing:.02em; }
        @keyframes modalFadeIn { from{opacity:0;}to{opacity:1;} }
        @keyframes modalSlideUp { from{transform:translateY(28px);opacity:0;}to{transform:translateY(0);opacity:1;} }
        .modal-backdrop { position:fixed;inset:0;background:rgba(0,0,0,.45);display:flex;align-items:flex-end;justify-content:center;z-index:50;animation:modalFadeIn .18s ease; }
        .modal-panel {
          background:#fff;width:100%;max-width:480px;max-height:85vh;overflow-y:auto;
          border-radius:18px 18px 0 0;padding:1rem 1.1rem 1.4rem;
          box-shadow:0 -8px 30px rgba(27,77,62,.18);
          animation:modalSlideUp .24s cubic-bezier(.16,1,.3,1);
        }
        @media (prefers-reduced-motion:reduce) { .modal-backdrop,.modal-panel { animation:none; } }
        @media (min-width:540px) { .modal-backdrop { align-items:center; } .modal-panel { border-radius:14px;max-height:80vh; } }
        .modal-head { display:flex;justify-content:space-between;align-items:center;margin-bottom:.8rem; }
        .modal-head h2 { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-size:1.15rem;color:var(--navy);margin:0;line-height:1.3; }
        .menu-list { display:flex;flex-direction:column;gap:.4rem; }
        .menu-row {
          display:flex;align-items:center;gap:.7rem;padding:.75rem .5rem;border-radius:8px;
          background:#F7F7F7;border:none;cursor:pointer;font-size:.92rem;font-weight:600;color:var(--text);
          width:100%;text-align:left;font-family:inherit;
        }
        .menu-row:hover { background:#EFEFEF; }
        label { display:block;font-size:.8rem;color:var(--text-soft);margin-bottom:.3rem; }
        input[type="text"],input[type="number"],input[type="search"],input[type="month"],input[type="email"],input[type="password"],input[type="tel"],select,textarea {
          width:100%;font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;font-size:.92rem;padding:.55rem .7rem;
          border:1px solid #DDD;border-radius:6px;background:#FAFAFA;color:var(--text);
        }
        input:focus-visible,select:focus-visible,textarea:focus-visible { outline:2px solid var(--indigo);border-color:var(--indigo); }
        .field { margin-bottom:.7rem; }
        .form-grid { display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-bottom:.7rem; }
        .btn {
          font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;font-weight:700;font-size:.9rem;background:var(--navy);color:#fff;
          border:none;border-radius:9px;padding:.6rem 1.1rem;cursor:pointer;display:inline-flex;
          align-items:center;gap:.4rem;box-shadow:var(--shadow-sm);
          transition:transform .1s ease,box-shadow .15s ease,background .15s ease;
        }
        .btn:active { transform:scale(.97); }
        .btn:disabled { background:#B9AF98;box-shadow:none;cursor:not-allowed; }
        .btn:focus-visible { outline:2px solid var(--indigo);outline-offset:2px; }
        .btn.secondary { background:transparent;color:var(--navy);border:1px solid var(--navy); }
        .btn.full { width:100%;justify-content:center; }
        .pick-list { display:flex;flex-direction:column;gap:.4rem;margin-bottom:.9rem;max-height:220px;overflow-y:auto; }
        .pick-item {
          display:flex;justify-content:space-between;align-items:center;background:#FAFAFA;
          border:1px solid #E5E5E5;border-radius:7px;padding:.55rem .75rem;cursor:pointer;width:100%;text-align:left;
          font-family:inherit;
        }
        .pick-item:hover,.pick-item.selected { border-color:var(--indigo);background:#EDEEFB; }
        .pick-item .t-title { font-weight:700;font-size:.88rem;line-height:1.4; }
        .pick-item .t-meta { font-size:.74rem;color:var(--text-soft);line-height:1.4; }
        .pick-item .badge { font-family:'JetBrains Mono',monospace;font-size:.7rem;color:var(--navy);background:#E4EFFB;padding:.15rem .4rem;border-radius:4px; }
        .current-pick {
          display:flex;justify-content:space-between;align-items:center;background:#EDEEFB;
          border:1px solid var(--indigo);border-radius:7px;padding:.5rem .75rem;margin-bottom:.7rem;font-size:.86rem;
        }
        .current-pick button { background:none;border:none;color:var(--indigo);font-weight:700;cursor:pointer;font-size:.78rem; }
        .stamp-card { margin-top:1rem;background:#FFF;border:1px dashed var(--danger);border-radius:8px;padding:.9rem;display:flex;align-items:center;gap:.9rem; }
        .stamp-mark {
          border:3px solid var(--danger);color:var(--danger);border-radius:8px;padding:.45rem .8rem;
          transform:rotate(-6deg);animation:stampIn .35s ease-out;text-align:center;flex:0 0 auto;
        }
        .stamp-mark .l1 { font-weight:800;font-size:.78rem;text-transform:uppercase;letter-spacing:.04em; }
        .stamp-mark .l2 { font-family:'JetBrains Mono',monospace;font-weight:700;font-size:.95rem; }
        @keyframes stampIn { 0%{transform:rotate(-6deg) scale(2.2);opacity:0;}70%{opacity:1;}100%{transform:rotate(-6deg) scale(1);opacity:1;} }
        @media (prefers-reduced-motion:reduce) { .stamp-mark { animation:none; } }
        .stamp-info { font-size:.84rem;color:var(--text-soft); }
        .stamp-info b { color:var(--text); }
        .row-list { display:flex;flex-direction:column;gap:.5rem; }
        .row-card {
          display:flex;justify-content:space-between;align-items:center;gap:.6rem;background:#FAF6EC;
          border:1px solid var(--line);border-radius:10px;padding:.6rem .8rem;box-shadow:var(--shadow-sm);
          transition:box-shadow .15s ease,transform .15s ease;
        }
        .row-card.overdue { border-color:var(--danger);background:#F8E9E7; }
        .row-card .title { font-weight:700;font-size:.88rem;line-height:1.4; }
        .row-card .meta { font-size:.74rem;color:var(--text-soft);line-height:1.4; }
        .row-card .due { font-family:'JetBrains Mono',monospace;font-size:.78rem; }
        .row-card.overdue .due { color:var(--danger);font-weight:700; }
        .returned-flash { font-size:.78rem;color:#1F8A5E;font-weight:700;display:flex;align-items:center;gap:.25rem; }
        table { width:100%;border-collapse:collapse; }
        th,td { text-align:left;padding:.5rem .35rem;border-bottom:1px solid #EEE;font-size:.82rem;line-height:1.4; }
        th { color:var(--text-soft);font-weight:700;font-size:.72rem; }
        .grid-stats { display:grid;grid-template-columns:1fr 1fr;gap:.7rem;margin-bottom:1rem; }
        .stat-card { background:#FAF6EC;border:1px solid var(--line);border-top:3px solid var(--sky);border-radius:10px;padding:.75rem .85rem;box-shadow:var(--shadow-sm); }
        .stat-card.warn { border-top-color:var(--danger); }
        .stat-card .num { font-family:'JetBrains Mono',monospace;font-size:1.4rem;font-weight:700;color:var(--navy); }
        .stat-card.warn .num { color:var(--danger); }
        .stat-card .label { font-size:.78rem;color:var(--text-soft);margin-top:.1rem; }
        .dash-heading { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-size:.95rem;color:var(--navy);margin:1.1rem 0 .5rem;display:flex;align-items:baseline;gap:.4rem;line-height:1.4; }
        .dash-heading:first-of-type { margin-top:.2rem; }
        .dash-heading .dash-sub { font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;font-weight:400;font-size:.74rem;color:var(--text-soft); }
        .rank { font-family:'JetBrains Mono',monospace;font-weight:700;color:var(--navy);width:26px;flex:0 0 auto;text-align:center;font-size:.88rem; }
        .dash-row { display:flex;align-items:center;gap:.6rem; }
        .lock-screen { position:fixed;inset:0;z-index:100;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:2rem 1.3rem;text-align:center;overflow-y:auto;background:var(--page-bg); }
        .lock-icon { width:56px;height:56px;border-radius:50%;background:var(--navy);color:#fff;display:flex;align-items:center;justify-content:center;margin-bottom:1rem; }
        .lock-screen h1 { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:800;font-size:1.3rem;color:var(--navy);margin:0 0 .15rem;line-height:1.3; }
        .lock-screen .sub { font-size:.74rem;color:var(--maroon);margin-bottom:1.6rem; }
        .lock-form { width:100%;max-width:320px;text-align:left; }
        .lock-form .field { margin-bottom:.8rem; }
        .lock-error { color:var(--danger);font-size:.82rem;font-weight:600;margin-bottom:.7rem;text-align:center; }
        .lock-hint { font-size:.76rem;color:var(--text-soft);margin-top:1rem;text-align:center; }
        .print-area { display:grid;grid-template-columns:1fr 1fr;gap:.6rem; }
        
        .print-area.books-print { 
  grid-template-columns: repeat(6, 1fr); 
  gap: 2px;
}
.id-card { border:1px solid var(--line);border-radius:6px;padding:.35rem;text-align:center;background:#fff; }
.id-card-name { font-weight:700;font-size:.72rem;color:var(--text);line-height:1.25; }
.id-card-meta { font-size:.62rem;color:var(--text-soft);margin-bottom:.2rem;line-height:1.25; }
.id-qrcode { width:100%;max-width:70px;height:auto;margin:0 auto;display:block; }

.book-label-card {
  padding: 1px 0 2px;
  border: 1px dashed #bbb;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  min-height: auto;
  overflow: hidden;
  break-inside: avoid;
  page-break-inside: avoid;
  background: #fff;
}
.book-label-code {
  font-family: 'JetBrains Mono', monospace;
  font-weight: 700;
  font-size: 0.55rem;
  margin-bottom: 1px;
  color: #000;
  line-height: 1.1;
  white-space: nowrap;
}

        .id-card-wrap { display:flex;justify-content:center;padding:.4rem 0 .2rem; }
        .lib-card {
          width:320px;max-width:100%;background:linear-gradient(135deg,#FDF8ED 0%,#FBF2D9 100%);
          border:3px solid var(--sky);border-radius:16px;overflow:hidden;box-shadow:var(--shadow-md);
          display:flex;flex-direction:column;
        }
        .lib-card-top { background:var(--navy);background-image:linear-gradient(135deg,var(--navy) 0%,var(--navy-deep) 100%);padding:.65rem .9rem;color:#fff; }
        .lib-card-brand-name { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:800;font-size:.95rem;letter-spacing:.02em;line-height:1.3; }
        .lib-card-brand-sub { font-size:.6rem;color:var(--gold-soft);margin-top:.15rem;line-height:1.3; }
        .lib-card-body { display:flex;align-items:center;gap:.8rem;padding:.9rem;flex:1; }
        .lib-card-info { flex:1;min-width:0; }
        .lib-card-name { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:700;font-size:1.05rem;color:var(--navy-deep);line-height:1.3; }
        .lib-card-meta { font-size:.78rem;color:var(--text-soft);margin-top:.2rem;line-height:1.3; }
        .lib-card-bottom { display:flex;align-items:center;justify-content:space-between;padding:.6rem .9rem .8rem;border-top:1px dashed var(--line); }
        .lib-card-id-label { font-family:'JetBrains Mono',monospace;font-size:.62rem;letter-spacing:.08em;color:var(--text-soft);font-weight:700; }
        .lib-card-qr-wrap { background:#fff;padding:4px;border-radius:6px;box-shadow:var(--shadow-sm);line-height:0; }
        .book-qr-wrap { display:flex;justify-content:center;margin:.4rem 0 .6rem; }
        .book-qr-box { background:#fff;padding:8px;border:2px solid var(--sky);border-radius:10px;box-shadow:var(--shadow-sm);line-height:0; }
        .certificate {
          width:360px;max-width:100%;aspect-ratio:4/3;background:#FDF8ED;
          background-image:
            linear-gradient(45deg,rgba(201,162,39,.06) 25%,transparent 25%),
            linear-gradient(-45deg,rgba(201,162,39,.06) 25%,transparent 25%);
          background-size:22px 22px;border:6px double var(--sky);border-radius:10px;
          padding:1.1rem 1.1rem .9rem;display:flex;flex-direction:column;align-items:center;text-align:center;
          box-shadow:var(--shadow-md);
        }
        .cert-badge { font-size:1.9rem;margin-bottom:.1rem; }
        .cert-title { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:800;font-size:1.02rem;color:var(--navy-deep);letter-spacing:.03em;text-transform:uppercase;line-height:1.3; }
        .cert-sub { font-size:.64rem;color:var(--maroon);margin-top:.1rem;margin-bottom:.55rem; }
        .cert-presented { font-size:.7rem;color:var(--text-soft); }
        .cert-name { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:700;font-size:1.25rem;color:var(--navy);margin:.3rem 0;border-bottom:2px solid var(--gold-soft);padding-bottom:.2rem;line-height:1.3; }
        .cert-desc { font-size:.72rem;color:var(--text);line-height:1.5;max-width:92%;margin-top:.25rem; }
        .cert-month { font-weight:700;color:var(--maroon); }
        .cert-footer { display:flex;justify-content:space-between;width:100%;margin-top:auto;padding-top:.7rem; }
        .cert-foot-item { font-size:.62rem;color:var(--text-soft);text-align:center; }
        .cert-foot-line { border-top:1px solid var(--text-soft);width:80px;margin:0 auto .2rem; }

        .settings-tabs {
          display:flex;gap:.35rem;flex-wrap:wrap;margin-bottom:1rem;border-bottom:1px solid var(--line);padding-bottom:.65rem;
        }
        .settings-tab {
          display:inline-flex;align-items:center;gap:.35rem;background:transparent;border:1px solid var(--line);
          border-radius:999px;padding:.4rem .85rem;font-size:.8rem;font-weight:700;cursor:pointer;
          color:var(--text-soft);font-family:inherit;transition:all .15s;
        }
        .settings-tab.active { background:var(--navy);color:#fff;border-color:var(--navy); }
        .settings-tab:hover:not(.active) { background:var(--row-bg); }
        .settings-sections { display:flex;flex-direction:column;gap:1rem; }
        .settings-section { background:#FAF6EC;border:1px solid var(--line);border-radius:10px;padding:.95rem 1.05rem; }
        .settings-section h3 { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-size:.95rem;color:var(--navy);margin:0 0 .7rem;display:flex;align-items:center;gap:.45rem;line-height:1.4; }
        .settings-section .field:last-child { margin-bottom:0; }
        .settings-section .form-grid:last-child { margin-bottom:0; }
        .settings-footer {
          position:sticky;bottom:-1.4rem;background:#fff;margin:1rem -1.1rem -1.4rem;
          padding:.85rem 1.1rem;border-top:1px solid var(--line);display:flex;flex-direction:column;gap:.35rem;
        }

        @media (min-width:640px) and (max-width:1023px) { .app { max-width:640px; } }

        @media (min-width:1024px) {
          .app { max-width:none;padding-bottom:2rem;padding-left:240px; }
          .sidebar {
            display:flex;position:fixed;inset:0 auto 0 0;width:240px;
            background:linear-gradient(180deg,#0F3328 0%,#1B4D3E 100%);color:#fff;
            flex-direction:column;padding:1rem 0 .8rem;z-index:30;
            box-shadow:2px 0 12px rgba(0,0,0,.12);overflow-y:auto;
          }
          .sidebar-brand { padding:.4rem 1.2rem 1rem;border-bottom:1px solid rgba(255,255,255,.12);margin-bottom:.8rem; }
          .sidebar-brand-logo { font-family:'Anek Malayalam', 'Noto Serif Malayalam', 'Playfair Display', serif;font-weight:800;font-size:1.3rem;line-height:1.3;color:#fff; }
          .sidebar-brand-sub { font-size:.68rem;color:var(--gold-soft);margin-top:.25rem;line-height:1.4; }
          .sidebar-actions { display:flex;flex-direction:column;gap:.4rem;padding:0 .7rem .9rem;margin-bottom:.6rem;border-bottom:1px solid rgba(255,255,255,.12); }
          .sidebar-action-btn {
            display:flex;align-items:center;gap:.6rem;background:var(--sky);color:var(--navy-deep);
            border:none;border-radius:8px;padding:.62rem .85rem;font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;
            font-weight:700;font-size:.85rem;cursor:pointer;text-align:left;
            transition:background .15s ease,transform .1s ease;
          }
          .sidebar-action-btn:hover { background:var(--gold-soft); }
          .sidebar-action-btn:active { transform:scale(.98); }
          .sidebar-action-btn svg { flex:0 0 auto;color:var(--navy-deep); }
          .sidebar-nav { display:flex;flex-direction:column;gap:.12rem;padding:0 .7rem;flex:1; }
          .sidebar-nav button {
            display:flex;align-items:center;gap:.7rem;background:transparent;color:rgba(255,255,255,.82);
            border:none;padding:.6rem .8rem;border-radius:8px;font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;
            font-size:.86rem;font-weight:500;cursor:pointer;text-align:left;position:relative;
            transition:background .15s ease,color .15s ease;
          }
          .sidebar-nav button:hover { background:rgba(255,255,255,.1);color:#fff; }
          .sidebar-nav button svg { flex:0 0 auto; }
          .sidebar-badge {
            position:absolute;right:.8rem;top:50%;transform:translateY(-50%);
            background:var(--danger);color:#fff;font-size:.68rem;font-weight:700;
            padding:.12rem .5rem;border-radius:999px;font-family:'JetBrains Mono',monospace;
          }
          .sidebar-footer { padding:.8rem .7rem 0;border-top:1px solid rgba(255,255,255,.12);display:flex;flex-direction:column;gap:.12rem; }
          .sidebar-footer button {
            display:flex;align-items:center;gap:.7rem;background:transparent;color:rgba(255,255,255,.65);
            border:none;padding:.55rem .8rem;border-radius:8px;font-family:'Anek Malayalam', 'Noto Sans Malayalam', 'Inter', sans-serif;
            font-size:.82rem;cursor:pointer;text-align:left;
            transition:background .15s ease,color .15s ease;
          }
          .sidebar-footer button:hover { background:rgba(255,255,255,.1);color:#fff; }
          .header { padding:1.5rem 2rem .8rem; }
          .header .brand { display:none; }
          .header .icon-btn { display:none; }
          .desktop-title { display:block; }
          .search-wrap { margin:0 2rem .8rem; }
          .search-wrap input { font-size:.95rem;padding-top:.85rem;padding-bottom:.85rem; }
          .class-row { margin:0 2rem 1rem;flex-wrap:wrap;overflow-x:visible; }
          .book-hint { margin:0 2rem .8rem; }
          .student-list { padding:0 2rem 2rem;display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:.7rem; }
          .bottom-bar { display:none; }
          .modal-backdrop { align-items:center;justify-content:center;padding:1rem; }
          .modal-panel { max-width:900px;max-height:90vh;border-radius:14px;padding:1.4rem 1.8rem 1.8rem;animation:modalFadeIn .18s ease; }
          .modal-panel.modal-wide { max-width:1200px; }
          .modal-body { font-size:.95rem; }
          .modal-panel .row-card { padding:.75rem .9rem; }
          .modal-panel .row-card .title { font-size:.94rem; }
          .modal-panel .row-card .meta { font-size:.78rem; }
          .modal-panel th,.modal-panel td { padding:.65rem .4rem;font-size:.86rem; }
          .settings-footer { bottom:-1.8rem;margin:1.2rem -1.8rem -1.8rem;padding:1rem 1.8rem; }
          .settings-sections { display:flex;flex-direction:column;gap:1rem; }
          .empty { padding:3rem 1rem; }
        }
        @media (min-width:1440px) { .student-list { grid-template-columns:repeat(auto-fill,minmax(360px,1fr)); } }

        @media print {
  .no-print, .sidebar, .top-fixed, .bottom-bar, .modal-head,
  .student-list, .class-row, .book-hint, .search-results, .empty {
    display: none !important;
  }
  .print-area .empty { display: block !important; }
  .modal-backdrop {
    position: static !important; display: block !important; background: transparent !important;
    padding: 0 !important; margin: 0 !important; animation: none !important; inset: auto !important;
  }
  .modal-panel {
    position: static !important; display: block !important; max-width: none !important;
    max-height: none !important; overflow: visible !important; box-shadow: none !important;
    padding: 0 !important; margin: 0 !important; border: none !important;
    background: transparent !important; animation: none !important;
  }
  .modal-body { padding: 0 !important; }
  
  /* അടിസ്ഥാന പേജ് ക്രമീകരണം */
  html, body {
    background: #fff !important; margin: 0 !important; padding: 0 !important;
    height: auto !important; overflow: visible !important;
    -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important;
  }
  .app { padding: 0 !important; margin: 0 !important; max-width: none !important; min-height: auto !important; }

  /* A4 — tight margins for max stickers */
  @page {
    size: A4;
    margin: 3mm !important;
  }

  .print-area { display: block !important; width: 100% !important; margin: 0 !important; padding: 0 !important; position: static !important; }
  
  /* Book QR labels: 6 per row, minimal whitespace */
  .print-area.books-print { 
    display: grid !important;
    grid-template-columns: repeat(6, 1fr) !important;
    gap: 1.5mm !important;
    width: 100% !important;
    align-content: start !important;
  }
  
  .book-label-card {
    box-sizing: border-box !important;
    page-break-inside: avoid !important;
    break-inside: avoid !important;
    display: flex !important;
    flex-direction: column !important;
    align-items: center !important;
    justify-content: flex-start !important;
    border: 0.4pt dashed #999 !important; 
    padding: 1mm 0.5mm !important;
    margin: 0 !important;
    background: #fff !important;
    overflow: hidden !important;
  }

  .book-label-code { 
    font-size: 7pt !important; 
    margin: 0 0 0.5mm 0 !important; 
    color: #000 !important; 
    line-height: 1.05 !important;
    font-weight: 700 !important;
    white-space: nowrap !important;
  }

  .print-area.catalog-list-print {
    display: block !important;
    width: 100% !important;
  }
  .catalog-list-print .cl-doc-head { text-align: center; margin-bottom: 4mm; }
  .catalog-list-print .cl-doc-head h1 {
    font-size: 14pt !important; margin: 0 0 1mm 0 !important; color: #000 !important;
  }
  .catalog-list-print .cl-doc-head .sub { font-size: 9pt !important; color: #333 !important; }
  .catalog-list-print .cl-section { page-break-inside: avoid; margin-bottom: 5mm; }
  .catalog-list-print .cl-section-title {
    font-size: 11pt !important; font-weight: 700 !important;
    margin: 0 0 2mm 0 !important; padding-bottom: 1mm !important;
    border-bottom: 0.6pt solid #000 !important; color: #000 !important;
  }
  .catalog-list-print table {
    width: 100% !important; border-collapse: collapse !important;
    font-size: 9pt !important; color: #000 !important;
  }
  .catalog-list-print th, .catalog-list-print td {
    border: 0.4pt solid #444 !important; padding: 1.5mm 2mm !important;
    text-align: left !important; vertical-align: top !important;
  }
  .catalog-list-print th { background: #eee !important; font-weight: 700 !important; }
  .catalog-list-print td.num, .catalog-list-print th.num {
    width: 10mm !important; text-align: center !important;
  }
  .catalog-list-print td.code, .catalog-list-print th.code {
    width: 22mm !important; font-family: ui-monospace, monospace !important;
  }
  .catalog-list-print tr { page-break-inside: avoid; }

  .print-area:not(.books-print):not(.catalog-list-print) { 
    display: grid !important;
    grid-template-columns: repeat(4, 1fr) !important;
    gap: 2mm !important;
  }

  /* QR size ~18–20mm — scannable, sticker-friendly */
  .book-label-card canvas,
  .book-label-card .id-qrcode {
    width: 18mm !important;
    height: 18mm !important;
    max-width: 18mm !important;
    max-height: 18mm !important;
    flex-shrink: 0 !important;
    display: block !important;
    margin: 0 auto !important;
  }
  .book-qr-wrap, .book-qr-wrap canvas {
    width: 18mm !important;
    height: 18mm !important;
    max-width: 18mm !important;
    flex-shrink: 0 !important;
    display: block !important;
    margin: 0 auto !important;
  }

  /* ID കാർഡ് */
  .id-card { 
    border: 1px dashed #ccc !important; 
    padding: 4px !important; 
    page-break-inside: avoid !important; 
  }
  .id-qrcode { 
    display: block !important; 
    visibility: visible !important; 
    opacity: 1 !important; 
    width: 100% !important; 
    max-width: 110px !important; 
    height: auto !important; 
  }

  body * { visibility: hidden !important; }
  .modal-backdrop, .modal-panel, .modal-body { visibility: visible !important; }
  .modal-backdrop *, .modal-panel *, .modal-body * { visibility: hidden !important; }
  .print-area, .print-area * { visibility: visible !important; }
  .print-area {
    position: absolute !important;
    left: 0 !important;
    top: 0 !important;
    width: 100% !important;
  }
}
        /* ---- Dark mode ---- */
        .app.dark {
          --page-bg:#15171a;--text:#e8e3d8;--text-soft:#a89b7f;--row-bg:#232528;
          --line:#34373c;--search-bg:#1f2124;
          --shadow-sm:0 1px 3px rgba(0,0,0,0.35);
          --shadow-md:0 4px 12px rgba(0,0,0,0.45);
        }
        .app.dark .top-fixed {
          background-color:#15171a;
          background-image:
            linear-gradient(45deg,rgba(201,162,39,0.05) 25%,transparent 25%),
            linear-gradient(-45deg,rgba(201,162,39,0.05) 25%,transparent 25%),
            linear-gradient(45deg,transparent 75%,rgba(201,162,39,0.05) 75%),
            linear-gradient(-45deg,transparent 75%,rgba(201,162,39,0.05) 75%);
        }
        .app.dark .brand h1,.app.dark .desktop-title h1 { color:#e8e3d8; }
        .app.dark .search-wrap input { background:#1f2124;color:var(--text); }
        .app.dark .class-row { background:#1f2124; }
        .app.dark .student-row { background:#232528; }
        .app.dark .modal-panel { background:#1a1c1f;color:var(--text); }
        .app.dark .modal-head h2 { color:#e8e3d8; }
        .app.dark .menu-row { background:#232528;color:var(--text); }
        .app.dark .menu-row:hover { background:#2a2d31; }
        .app.dark .search-results { background:#1a1c1f;border-color:#34373c; }
        .app.dark .search-result-item:hover { background:#232528; }
        .app.dark .settings-section { background:#232528; }
        .app.dark .settings-section h3 { color:#e8e3d8; }
        .app.dark .settings-footer { background:#1a1c1f; }
        .app.dark .settings-tab { border-color:#34373c; color:var(--text-soft); }
        .app.dark .settings-tab.active { background:var(--navy); color:#fff; border-color:var(--navy); }
        .app.dark .settings-tab:hover:not(.active) { background:#232528; }
        .app.dark input[type="text"],.app.dark input[type="number"],.app.dark input[type="search"],
        .app.dark input[type="month"],.app.dark input[type="email"],.app.dark input[type="password"],
        .app.dark input[type="tel"],.app.dark select,.app.dark textarea {
          background:#1f2124;color:var(--text);border-color:#34373c;
        }
        .app.dark .row-card { background:#232528; }
        .app.dark .row-card.overdue { background:#3a1f1f; }
        .app.dark .stat-card { background:#232528; }
        .app.dark .stat-card .num { color:#c9a227; }
        .app.dark .pick-item { background:#1f2124;border-color:#34373c; }
        .app.dark .pick-item.selected { background:#2a3a2e; }
        .app.dark .current-pick { background:#2a3a2e; }
        .app.dark .stamp-card { background:#1a1c1f; }
        .app.dark .bottom-bar { background:#1a1c1f; }
        .app.dark .book-hint { background:#1e2a35;border-color:#2a3a45;color:#a8c5d8; }
        .app.dark .empty { color:var(--text-soft); }
        .app.dark th { color:var(--text-soft); }
        .app.dark td { border-bottom-color:#34373c; }
        .app.dark .lock-screen { background:#15171a; }
        .app.dark .lock-screen h1 { color:#e8e3d8; }
        .app.dark .search-section-title { color:#8a7f68; }
        .app.dark .sidebar { background:linear-gradient(180deg,#0a1512 0%,#0f1f19 100%); }
      `}</style>

      {!authReady ? (
        <div className="empty">Loading...</div>
      ) : !user ? (
        <div className="lock-screen">
          <div className="lock-icon"><Lock size={26} /></div>
          <h1>{appSettings.libraryName || "NMMI ISLAMIC LIBRARY"}</h1>
          <div className="sub">{appSettings.librarySubtitle || "Nandiyil Muhammed Musliyar Memorial Islamic Library"}</div>
          <form className="lock-form" onSubmit={handleSignIn}>
            <p style={{ fontSize: ".86rem", color: "var(--text-soft)", marginBottom: ".9rem", textAlign: "center" }}>
              Sign in with the staff account created for you in Firebase.
            </p>
            {pwError && <div className="lock-error">{pwError}</div>}
            <div className="field"><label>Email</label><input type="email" value={signInEmail} onChange={(e) => setSignInEmail(e.target.value)} autoFocus required /></div>
            <div className="field"><label>Password</label><input type="password" value={signInPassword} onChange={(e) => setSignInPassword(e.target.value)} required /></div>
            <button type="submit" className="btn full" disabled={signingIn}><Lock size={15} /> {signingIn ? "Signing in..." : "Sign In"}</button>
            <div className="lock-hint">No account yet? Add one in the Firebase Console under Authentication → Users.</div>
          </form>
        </div>
      ) : (
        <>
          <aside className="sidebar">
            <div className="sidebar-brand">
              <div className="sidebar-brand-logo">{(appSettings.libraryName || "NMMI").split(" ")[0]}</div>
              <div className="sidebar-brand-sub">
                {appSettings.libraryName || "Islamic Library"}<br />
                {appSettings.librarySubtitle || "Nandiyil Muhammed Musliyar Memorial"}
              </div>
            </div>
            <div className="sidebar-actions">
              <button className="sidebar-action-btn" onClick={openIssue}><BookMarked size={18} /><span>Issue Book</span></button>
              <button className="sidebar-action-btn" onClick={openReturn}><RotateCcw size={18} /><span>Return Book</span></button>
              <button className="sidebar-action-btn" onClick={openAddStudent}><UserPlus size={18} /><span>Add Student</span></button>
            </div>
            <nav className="sidebar-nav">
              <button onClick={() => setSheet("dashboard")}><LayoutDashboard size={18} /> Dashboard</button>
              <button onClick={() => setSheet("catalog")}><Library size={18} /> Book Catalog</button>
              <button onClick={() => setSheet("bookCategories")}><Bookmark size={18} /> Categories</button>
              <button onClick={() => setSheet("classes")}><Layers size={18} /> Classes</button>
              <button onClick={openPromotion}><GraduationCap size={18} /> Promotion</button>
              <button onClick={() => setSheet("overdue")}>
                <AlertTriangle size={18} /> Overdue
                {overdueTx.length > 0 && <span className="sidebar-badge">{overdueTx.length}</span>}
              </button>
              <button onClick={() => { setCertMonth(todayISO().slice(0, 7)); setCertStudentId(""); setSheet("certificate"); }}>
                <Award size={18} /> Certificate
              </button>
              <button onClick={() => setSheet("printCards")}><Printer size={18} /> Print QR Labels</button>
              <button type="button" onClick={() => { setPrintListCategory("ALL"); setSheet("printBookList"); }}>
                <Printer size={18} /> Print Book List
              </button>
              <button onClick={() => { setSettingsDraft(appSettings); setSettingsSavedMsg(""); setSettingsTab("library"); setSheet("settings"); }}>
                <Settings size={18} /> Settings
              </button>
            </nav>
          </aside>

          <div className="top-fixed">
            <div className="header">
              <div className="brand">
                <h1>{appSettings.libraryName || "NMMI ISLAMIC LIBRARY"}</h1>
                <div className="sub">{appSettings.librarySubtitle || "Nandiyil Muhammed Musliyar Memorial Islamic Library"}</div>
              </div>
              <div className="desktop-title">
                <h1>Students</h1>
                <div className="sub">
                  {filteredStudents.length} student{filteredStudents.length === 1 ? "" : "s"}
                  {selectedClass !== "ALL" ? ` · ${selectedClass || "Unassigned"}` : ""}
                </div>
              </div>
              <button className="icon-btn" onClick={() => setSheet("menu")} aria-label="Menu"><MoreVertical size={22} /></button>
            </div>

            <div className="search-wrap" ref={searchWrapRef}>
              <Search size={16} className="icon" />
              <input
                type="search"
                className="with-scan"
                placeholder="Search students, books, or codes..."
                value={homeQuery}
                onChange={(e) => {
                  setHomeQuery(e.target.value);
                  setShowSearchResults(e.target.value.trim().length > 0);
                }}
                onFocus={() => { if (homeQuery.trim().length > 0) setShowSearchResults(true); }}
              />
              <button type="button" className="scan-btn" onClick={() => openScanner("home")} aria-label="Scan QR code"><Camera size={15} /></button>

              {showSearchResults && homeQuery.trim().length > 0 && (
                <div className="search-results">
                  {searchStudentMatches.length > 0 && (
                    <div className="search-section">
                      <div className="search-section-title"><UserPlus size={12} /> Students ({searchStudentMatches.length})</div>
                      {searchStudentMatches.map((s) => (
                        <button key={s.id} className="search-result-item" onClick={() => { setShowSearchResults(false); setHomeQuery(""); openStudentDetail(s.id); }}>
                          <Avatar name={s.name} photoUrl={s.photoUrl} size={32} />
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="sr-title">{s.name}</div>
                            <div className="sr-meta">{s.className || "Unassigned"}{s.roll ? ` · Roll ${s.roll}` : ""}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchBookMatches.length > 0 && (
                    <div className="search-section">
                      <div className="search-section-title"><Library size={12} /> Books ({searchBookMatches.length})</div>
                      {searchBookMatches.map((b) => (
                        <button key={b.id} className="search-result-item" onClick={() => { setShowSearchResults(false); setHomeQuery(""); openBookDetail(b.id); }}>
                          <div className="sr-icon"><Library size={16} /></div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div className="sr-title">{b.title}</div>
                            <div className="sr-meta">{b.author ? `${b.author} · ` : ""}{b.code} · {b.availableCopies}/{b.totalCopies}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchStudentMatches.length === 0 && searchBookMatches.length === 0 && (
                    <div className="search-no-results">No matches for "{homeQuery}"</div>
                  )}
                </div>
              )}
            </div>

            <div className="class-row">
              <button className={`class-chip ${selectedClass === "ALL" ? "active" : ""}`} onClick={() => setSelectedClass("ALL")}>ALL</button>
              {students.some((s) => !s.className) && (
                <button className={`class-chip ${selectedClass === "" ? "active" : ""}`} onClick={() => setSelectedClass("")}>Unassigned</button>
              )}
              {classes.map((c) => (
                <button key={c} className={`class-chip ${selectedClass === c ? "active" : ""}`} onClick={() => setSelectedClass(c)}>{c}</button>
              ))}
            </div>
          </div>

          {!showSearchResults && bookMatchForSearch && (
            <div className="book-hint">
              <b>{bookMatchForSearch.title}</b> ({bookMatchForSearch.code}) — {bookMatchForSearch.availableCopies}/
              {bookMatchForSearch.totalCopies} available
              {(() => {
                const holders = activeTx.filter((t) => t.bookId === bookMatchForSearch.id)
                  .map((t) => studentById(t.studentId)).filter(Boolean);
                if (holders.length === 0) return null;
                return <> · with: {holders.map((h) => h.name).join(", ")}</>;
              })()}
            </div>
          )}

          {loading ? (
            <div className="empty">Loading...</div>
          ) : filteredStudents.length === 0 ? (
            <div className="empty">
              {students.length === 0 ? "No students added yet. Use the Add Student button below to get started." : "No matching students."}
            </div>
          ) : (
            <div className="student-list">
              {filteredStudents.map((s) => {
                const holding = studentActiveTx(s.id).length;
                const overdue = studentHasOverdue(s.id);
                const isSelected = selectedStudentId === s.id;
                return (
                  <div key={s.id} className={`student-row ${isSelected ? "selected" : ""}`}>
                    <button className="student-row-main" onClick={() => setSelectedStudentId(isSelected ? null : s.id)}>
                      <Avatar name={s.name} photoUrl={s.photoUrl}>
                        {overdue && <span className="dot-badge" />}
                        {isSelected && <span className="check-badge"><Check size={10} color="#fff" /></span>}
                      </Avatar>
                      <div>
                        <div className="student-name">{s.name}</div>
                        <div className="student-meta">
                          {s.className || "Unassigned"}{s.roll ? ` · Roll ${s.roll}` : ""}
                          {holding > 0 ? ` · holding ${holding}` : ""}
                        </div>
                      </div>
                    </button>
                    <button className="row-view-btn" onClick={() => openStudentDetail(s.id)} aria-label={`View ${s.name}'s book history`}>
                      <ChevronRight size={20} />
                    </button>
                  </div>
                );
              })}
            </div>
          )}

          <div className="bottom-bar">
            <button className="bottom-item" onClick={openIssue}><span className="bottom-dot"><BookMarked size={16} /></span><span className="label">ISSUE BOOK</span></button>
            <button className="bottom-item" onClick={openReturn}><span className="bottom-dot"><RotateCcw size={16} /></span><span className="label">RETURN BOOK</span></button>
            <button className="bottom-item" onClick={openAddStudent}><span className="bottom-dot"><UserPlus size={16} /></span><span className="label">ADD STUDENT</span></button>
          </div>

          {sheet === "menu" && (
            <Modal title="More" onClose={() => setSheet(null)}>
              <div className="menu-list">
                <button className="menu-row" onClick={() => setSheet("dashboard")}><LayoutDashboard size={18} /> Dashboard</button>
                <button className="menu-row" onClick={() => setSheet("catalog")}><Library size={18} /> Book Catalog</button>
                <button className="menu-row" onClick={() => setSheet("bookCategories")}><Bookmark size={18} /> Book Categories</button>
                <button className="menu-row" onClick={() => setSheet("classes")}><Layers size={18} /> Manage Classes</button>
                <button className="menu-row" onClick={openPromotion}><GraduationCap size={18} /> Class Promotion</button>
                <button className="menu-row" onClick={() => setSheet("overdue")}>
                  <AlertTriangle size={18} /> Overdue Books
                  {overdueTx.length > 0 && <span style={{ marginLeft: "auto", background: "var(--danger)", color: "#fff", padding: ".15rem .5rem", borderRadius: "999px", fontSize: ".7rem" }}>{overdueTx.length}</span>}
                </button>
                <button className="menu-row" onClick={() => { setCertMonth(todayISO().slice(0, 7)); setCertStudentId(""); setSheet("certificate"); }}>
                  <Award size={18} /> Monthly Certificate
                </button>
                <button className="menu-row" onClick={() => setSheet("printCards")}><Printer size={18} /> Print QR Labels</button>
                <button type="button" className="menu-row" onClick={() => { setPrintListCategory("ALL"); setSheet("printBookList"); }}>
                  <Printer size={18} /> Print Book List
                </button>
                <button className="menu-row" onClick={() => { setSettingsDraft(appSettings); setSettingsSavedMsg(""); setSettingsTab("library"); setSheet("settings"); }}>
                  <Settings size={18} /> Settings
                </button>
              </div>
            </Modal>
          )}

          {sheet === "changePassword" && (
            <Modal title="Change Password" onClose={() => setSheet(null)}>
              {changeSuccess ? (
                <div className="empty"><Check size={18} style={{ marginBottom: ".3rem" }} /><br />Password updated.</div>
              ) : (
                <form onSubmit={handleChangePassword}>
                  {changeError && <div className="lock-error">{changeError}</div>}
                  <div className="field"><label>New password</label><input type="password" value={changeNewPw} onChange={(e) => setChangeNewPw(e.target.value)} required /></div>
                  <div className="field"><label>Confirm new password</label><input type="password" value={changeNewPw2} onChange={(e) => setChangeNewPw2(e.target.value)} required /></div>
                  <button type="submit" className="btn full"><Lock size={15} /> Update Password</button>
                </form>
              )}
            </Modal>
          )}

          {sheet === "settings" && (
            <Modal title="Settings" onClose={() => setSheet(null)} wide>
              <div className="settings-tabs">
                <button type="button" className={`settings-tab ${settingsTab === "library" ? "active" : ""}`} onClick={() => setSettingsTab("library")}>
                  <Library size={14} /> Library Info
                </button>
                <button type="button" className={`settings-tab ${settingsTab === "loan" ? "active" : ""}`} onClick={() => setSettingsTab("loan")}>
                  <Clock size={14} /> Loan Rules
                </button>
                <button type="button" className={`settings-tab ${settingsTab === "appearance" ? "active" : ""}`} onClick={() => setSettingsTab("appearance")}>
                  <Palette size={14} /> Appearance
                </button>
                <button type="button" className={`settings-tab ${settingsTab === "data" ? "active" : ""}`} onClick={() => setSettingsTab("data")}>
                  <FileDown size={14} /> Data & Backup
                </button>
                <button type="button" className={`settings-tab ${settingsTab === "account" ? "active" : ""}`} onClick={() => { setChangeNewPw(""); setChangeNewPw2(""); setChangeError(""); setChangeSuccess(false); setSettingsTab("account"); }}>
                  <Lock size={14} /> Account
                </button>
              </div>

              <div className="settings-sections">
                {settingsTab === "library" && (
                  <div className="settings-section">
                    <h3><Library size={16} /> Library Info</h3>
                    <div className="field">
                      <label>Library name</label>
                      <input type="text" value={settingsDraft.libraryName} onChange={(e) => setSettingsDraft({ ...settingsDraft, libraryName: e.target.value })} />
                    </div>
                    <div className="field">
                      <label>Subtitle</label>
                      <input type="text" value={settingsDraft.librarySubtitle} onChange={(e) => setSettingsDraft({ ...settingsDraft, librarySubtitle: e.target.value })} />
                    </div>
                    <div className="form-grid">
                      <div>
                        <label>Librarian name</label>
                        <input type="text" value={settingsDraft.librarianName} onChange={(e) => setSettingsDraft({ ...settingsDraft, librarianName: e.target.value })} placeholder="For certificates" />
                      </div>
                      <div>
                        <label>Phone</label>
                        <input type="tel" value={settingsDraft.phone} onChange={(e) => setSettingsDraft({ ...settingsDraft, phone: e.target.value })} />
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === "loan" && (
                  <div className="settings-section">
                    <h3><Clock size={16} /> Loan Rules</h3>
                    <div className="form-grid">
                      <div>
                        <label>Default loan days</label>
                        <input type="number" min="1" value={settingsDraft.defaultLoanDays} onChange={(e) => setSettingsDraft({ ...settingsDraft, defaultLoanDays: parseInt(e.target.value) || 14 })} />
                      </div>
                      <div>
                        <label>Max books per student (0 = unlimited)</label>
                        <input type="number" min="0" value={settingsDraft.maxBooksPerStudent} onChange={(e) => setSettingsDraft({ ...settingsDraft, maxBooksPerStudent: parseInt(e.target.value) || 0 })} />
                      </div>
                    </div>
                    <div className="form-grid">
                      <div>
                        <label>Fine per day (₹)</label>
                        <input type="number" min="0" value={settingsDraft.finePerDay} onChange={(e) => setSettingsDraft({ ...settingsDraft, finePerDay: parseInt(e.target.value) || 0 })} />
                      </div>
                      <div>
                        <label>Grace days before fine</label>
                        <input type="number" min="0" value={settingsDraft.graceDays} onChange={(e) => setSettingsDraft({ ...settingsDraft, graceDays: parseInt(e.target.value) || 0 })} />
                      </div>
                    </div>
                  </div>
                )}

                {settingsTab === "appearance" && (
                  <div className="settings-section">
                    <h3><Palette size={16} /> Appearance</h3>
                    <label style={{ display: "flex", alignItems: "center", gap: ".6rem", cursor: "pointer", fontSize: ".92rem", color: "var(--text)", marginBottom: 0 }}>
                      <input type="checkbox" checked={settingsDraft.darkMode} onChange={(e) => setSettingsDraft({ ...settingsDraft, darkMode: e.target.checked })} style={{ width: "auto", margin: 0 }} />
                      Dark mode
                    </label>
                  </div>
                )}

                {settingsTab === "data" && (
                  <div className="settings-section">
                    <h3><FileDown size={16} /> Data & Backup</h3>
                    <p style={{ fontSize: ".8rem", color: "var(--text-soft)", margin: "0 0 .7rem" }}>
                      Download a snapshot of your library data as CSV. Safe to open in Excel or Google Sheets.
                    </p>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: ".5rem" }}>
                      <button type="button" className="btn secondary" onClick={exportBooksCSV}><FileDown size={14} /> Books</button>
                      <button type="button" className="btn secondary" onClick={exportStudentsCSV}><FileDown size={14} /> Students</button>
                      <button type="button" className="btn secondary" onClick={exportTransactionsCSV}><FileDown size={14} /> Transactions</button>
                    </div>
                  </div>
                )}

                {settingsTab === "account" && (
                  <div className="settings-section">
                    <h3><Lock size={16} /> Account</h3>
                    {changeSuccess ? (
                      <div className="empty" style={{ padding: "1rem 0" }}><Check size={18} style={{ marginBottom: ".3rem" }} /><br />Password updated.</div>
                    ) : (
                      <form onSubmit={handleChangePassword}>
                        {changeError && <div className="lock-error">{changeError}</div>}
                        <div className="field"><label>New password</label><input type="password" value={changeNewPw} onChange={(e) => setChangeNewPw(e.target.value)} required /></div>
                        <div className="field"><label>Confirm new password</label><input type="password" value={changeNewPw2} onChange={(e) => setChangeNewPw2(e.target.value)} required /></div>
                        <button type="submit" className="btn full"><Lock size={15} /> Update Password</button>
                      </form>
                    )}
                    <div style={{ borderTop: "1px solid var(--line)", marginTop: "1.1rem", paddingTop: ".9rem" }}>
                      <button type="button" className="btn secondary full" onClick={handleSignOut}><LogOut size={15} /> Sign Out</button>
                    </div>
                  </div>
                )}
              </div>

              {settingsTab !== "account" && (
                <div className="settings-footer">
                  {settingsSavedMsg && (
                    <div style={{ color: settingsSavedMsg.startsWith("✅") ? "#1F8A5E" : "var(--danger)", fontSize: ".84rem", fontWeight: 700 }}>{settingsSavedMsg}</div>
                  )}
                  <button className="btn full" onClick={saveSettings} disabled={settingsSaving}>
                    <Save size={16} /> {settingsSaving ? "Saving..." : "Save Settings"}
                  </button>
                </div>
              )}
            </Modal>
          )}

          {sheet === "printCards" && (
            <Modal title="Print QR Labels" onClose={() => setSheet(null)} wide>
              <div className="no-print">
                <div style={{ display: "flex", gap: ".5rem", marginBottom: ".7rem" }}>
                  <button className={`btn ${printMode === "students" ? "" : "secondary"}`} style={{ flex: 1, justifyContent: "center" }} onClick={() => setPrintMode("students")}>Students</button>
                  <button className={`btn ${printMode === "books" ? "" : "secondary"}`} style={{ flex: 1, justifyContent: "center" }} onClick={() => setPrintMode("books")}>Books</button>
                </div>
                {printMode === "students" && (
                  <select value={printClass} onChange={(e) => setPrintClass(e.target.value)} style={{ marginBottom: ".7rem" }}>
                    <option value="ALL">All classes</option>
                    {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                )}
                {printMode === "books" && (() => {
                  const countBy = {};
                  books.forEach((b) => { const k = (b.category || "").trim() || "__NONE__"; countBy[k] = (countBy[k] || 0) + 1; });
                  const names = [...categories];
                  Object.keys(countBy).forEach((k) => { if (k !== "__NONE__" && !names.some((n) => n.toLowerCase() === k.toLowerCase())) names.push(k); });
                  names.sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
                  return (
                    <select value={printBookCategory} onChange={(e) => setPrintBookCategory(e.target.value)} style={{ marginBottom: ".7rem" }}>
                      <option value="ALL">All categories ({books.length})</option>
                      {names.map((c) => {
                        const label = (categoryMeta[c] && categoryMeta[c].label) ? `${c} \u00b7 ${categoryMeta[c].label}` : c;
                        return <option key={c} value={c}>{label} ({countBy[c] || 0})</option>;
                      })}
                      {countBy.__NONE__ > 0 && <option value="__NONE__">No category ({countBy.__NONE__})</option>}
                    </select>
                  );
                })()}
                <p style={{ fontSize: ".78rem", color: "var(--text-soft)", marginBottom: ".8rem" }}>
                  Each QR code encodes the {printMode === "students" ? "student's roll number" : "book's code (prefixed with BOOK:)"} — scanning it in the app finds that {printMode === "students" ? "student" : "book"} automatically.
                  Tap Print, then choose "Save as PDF" to print or share.
                </p>
                <button className="btn full" onClick={() => { setTimeout(() => window.print(), 500); }}><Printer size={16} /> Print / Save as PDF</button>
              </div>
              <div className={`print-area ${printMode === "books" ? "books-print" : ""}`} style={{ marginTop: ".8rem" }}>
                {printMode === "students"
                  ? students.filter((s) => printClass === "ALL" || s.className === printClass).map((s) => (
                      <div className="id-card" key={s.id}>
                        <div className="id-card-name">{s.name}</div>
                        <div className="id-card-meta">{s.className || "Unassigned"}{s.roll ? ` · Roll ${s.roll}` : ""}</div>
                        <QRCodeCanvas value={s.roll} />
                      </div>
                    ))
                  : books
                      .filter((b) => {
                        if (printBookCategory === "ALL") return true;
                        const c = (b.category || "").trim();
                        return printBookCategory === "__NONE__" ? !c : c.toLowerCase() === printBookCategory.toLowerCase();
                      })
                      .sort((a, b) => (a.code || "").localeCompare(b.code || "", undefined, { numeric: true, sensitivity: "base" }))
                      .map((b) => (
                        <div className="id-card book-label-card" key={b.id}>
                          <div className="book-label-code">{b.code}</div>
                          <QRCodeCanvas value={bookQrValue(b.code)} size={62} />
                        </div>
                      ))}
              </div>
            </Modal>
          )}



          {sheet === "printBookList" && (() => {
            const listBooks = (printListCategory === "ALL"
              ? [...books]
              : books.filter((b) => (b.category || "") === printListCategory)
            ).sort((a, b) => {
              const ca = (a.category || "").localeCompare(b.category || "", undefined, { sensitivity: "base" });
              if (ca !== 0) return ca;
              return String(a.code || "").localeCompare(String(b.code || ""), undefined, { numeric: true, sensitivity: "base" });
            });
            const groups = [];
            let current = null;
            for (const b of listBooks) {
              const cat = b.category || UNCATEGORIZED;
              if (!current || current.cat !== cat) {
                current = { cat, items: [] };
                groups.push(current);
              }
              current.items.push(b);
            }
            return (
              <Modal title="Print Book List (A4)" onClose={() => setSheet(null)} wide>
                <div className="no-print">
                  <div className="field">
                    <label>Category / section</label>
                    <select value={printListCategory} onChange={(e) => setPrintListCategory(e.target.value)}>
                      <option value="ALL">All categories ({books.length})</option>
                      {categories.map((c) => {
                        const n = books.filter((b) => (b.category || "") === c).length;
                        return <option key={c} value={c}>{c} ({n})</option>;
                      })}
                    </select>
                  </div>
                  <p style={{ fontSize: ".78rem", color: "var(--text-soft)", marginBottom: ".8rem" }}>
                    # · Code · Book name · Author — A4. Section then code order.
                  </p>
                  <button className="btn full" type="button" onClick={() => { setTimeout(() => window.print(), 400); }}>
                    <Printer size={16} /> Print / Save as PDF
                  </button>
                </div>
                <div className="print-area catalog-list-print" style={{ marginTop: ".9rem" }}>
                  <div className="cl-doc-head">
                    <h1>{appSettings.libraryName || "NMMI ISLAMIC LIBRARY"}</h1>
                    <div className="sub">
                      Book Catalogue{printListCategory !== "ALL" ? ` · ${printListCategory}` : ""} · {listBooks.length} books
                    </div>
                  </div>
                  {groups.length === 0 ? (
                    <div className="empty">No books in this selection.</div>
                  ) : (
                    groups.map((g) => (
                      <div key={g.cat} className="cl-section">
                        <div className="cl-section-title">{g.cat} ({g.items.length})</div>
                        <table>
                          <thead>
                            <tr>
                              <th className="num">#</th>
                              <th className="code">Code</th>
                              <th>Book name</th>
                              <th>Author</th>
                            </tr>
                          </thead>
                          <tbody>
                            {g.items.map((b, i) => (
                              <tr key={b.id}>
                                <td className="num">{i + 1}</td>
                                <td className="code">{b.code || "—"}</td>
                                <td>{b.title || "—"}</td>
                                <td>{b.author || "—"}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    ))
                  )}
                </div>
              </Modal>
            );
          })()}

{sheet === "issue" && (
            <Modal title="Issue Book" onClose={() => setSheet(null)}>
              {selectedStudent ? (
                <div className="current-pick">
                  <span>Student: <b>{selectedStudent.name}</b> ({selectedStudent.className})</span>
                  <button onClick={() => setSelectedStudentId(null)}>Change</button>
                </div>
              ) : (
                <div className="field">
                  <label>Find student</label>
                  <div className="scan-row">
                    <input type="search" value={issueStudentQuery} onChange={(e) => setIssueStudentQuery(e.target.value)} placeholder="Name or roll number..." />
                    <button type="button" className="scan-btn-inline" onClick={() => openScanner("issueStudent")} aria-label="Scan student QR"><Camera size={16} /></button>
                  </div>
                  <div className="pick-list">
                    {issueStudentMatches.length === 0 && <div className="empty">No students found</div>}
                    {issueStudentMatches.map((s) => (
                      <button key={s.id} className="pick-item" onClick={() => setSelectedStudentId(s.id)}>
                        <span className="badge">{s.roll}</span>
                        <span><div className="t-title">{s.name}</div><div className="t-meta">{s.className}</div></span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
              <div className="field">
                <label>Find book</label>
                <div style={{ display: "flex", gap: ".5rem" }}>
                  <input type="search" style={{ flex: 1 }} value={bookQuery} onChange={(e) => setBookQuery(e.target.value)} placeholder="Title, author or code..." />
                  <button type="button" className="scan-btn-inline" onClick={() => openScanner("issueBook")} aria-label="Scan book QR"><Camera size={16} /></button>
                </div>
                <div className="pick-list">
                  {issueBookMatches.length === 0 && <div className="empty">No books found</div>}
                  {issueBookMatches.map((b) => (
                    <button key={b.id} className={`pick-item ${selectedBook?.id === b.id ? "selected" : ""}`} onClick={() => setSelectedBook(b)} disabled={b.availableCopies < 1}>
                      <span className="badge">{b.availableCopies}/{b.totalCopies}</span>
                      <span><div className="t-title">{b.title}</div><div className="t-meta">{b.author} · {b.code}</div></span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="form-grid" style={{ gridTemplateColumns: "120px 1fr", alignItems: "end" }}>
                <div><label>Days</label><input type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} /></div>
                <div>
                  <button className="btn full" disabled={!selectedStudentId || !selectedBook || selectedBook.availableCopies < 1} onClick={issueBook}>
                    <BookMarked size={16} /> Issue Book
                  </button>
                </div>
              </div>
              {lastIssued && (
                <div className="stamp-card">
                  <div className="stamp-mark"><div className="l1">Issued</div><div className="l2">{formatDate(lastIssued.dueDate)}</div></div>
                  <div className="stamp-info">
                    <b>{lastIssued.bookTitle}</b> issued to {lastIssued.studentName}.<br />Due on <b>{formatDate(lastIssued.dueDate)}</b>
                  </div>
                </div>
              )}
            </Modal>
          )}

          {sheet === "return" && (
            <Modal title="Return Book" onClose={() => setSheet(null)}>
              {selectedStudent ? (
                <>
                  <div className="current-pick">
                    <span>Student: <b>{selectedStudent.name}</b> ({selectedStudent.className})</span>
                    <button onClick={() => setSelectedStudentId(null)}>Change</button>
                  </div>
                  {studentActiveTx(selectedStudent.id).length === 0 ? (
                    <div className="empty">This student has no books currently issued.</div>
                  ) : (
                    <div className="row-list">
                      {studentActiveTx(selectedStudent.id).map((t) => {
                        const book = bookById(t.bookId);
                        const overdue = t.dueDate < todayISO();
                        return (
                          <div key={t.id} className={`row-card ${overdue ? "overdue" : ""}`}>
                            <div><div className="title">{book?.title}</div><div className="meta">{book?.code}</div></div>
                            <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
                              <div className="due">{overdue ? "Overdue: " : "Due: "}{formatDate(t.dueDate)}</div>
                              {justReturnedId === t.id ? (
                                <span className="returned-flash"><Check size={14} /> Returned</span>
                              ) : (
                                <button className="btn secondary" onClick={() => returnBook(t.id)}><RotateCcw size={13} /> Return</button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="field" style={{ display: "flex", gap: ".5rem" }}>
                    <input type="search" style={{ flex: 1 }} value={returnQuery} onChange={(e) => setReturnQuery(e.target.value)} placeholder="Search book or student name..." />
                    <button type="button" className="scan-btn-inline" onClick={() => openScanner("return")} aria-label="Scan QR"><Camera size={16} /></button>
                  </div>
                  {returnSearchMatches.length === 0 ? (
                    <div className="empty">No books currently issued.</div>
                  ) : (
                    <div className="row-list">
                      {returnSearchMatches.map((r) => {
                        const overdue = r.tx.dueDate < todayISO();
                        return (
                          <div key={r.tx.id} className={`row-card ${overdue ? "overdue" : ""}`}>
                            <div><div className="title">{r.book.title}</div><div className="meta">{r.student.name} ({r.student.className})</div></div>
                            <div style={{ display: "flex", alignItems: "center", gap: ".6rem" }}>
                              <div className="due">{overdue ? "Overdue: " : "Due: "}{formatDate(r.tx.dueDate)}</div>
                              {justReturnedId === r.tx.id ? (
                                <span className="returned-flash"><Check size={14} /> Returned</span>
                              ) : (
                                <button className="btn secondary" onClick={() => returnBook(r.tx.id)}><RotateCcw size={13} /> Return</button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </>
              )}
            </Modal>
          )}

          {sheet === "addStudent" && (
            <Modal title="Students" onClose={() => setSheet(null)} wide>
              <form onSubmit={addStudent}>
                <div className="field"><label>Name</label><input type="text" value={studentForm.name} onChange={(e) => setStudentForm({ ...studentForm, name: e.target.value })} required /></div>
                <div className="form-grid">
                  <div>
                    <label>Class</label>
                    <select value={studentForm.className} onChange={(e) => setStudentForm({ ...studentForm, className: e.target.value })}>
                      <option value="">Unassigned</option>
                      {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div><label>Roll number</label><input type="text" value={studentForm.roll} onChange={(e) => setStudentForm({ ...studentForm, roll: e.target.value })} required /></div>
                </div>
                <div className="field"><label>Phone (optional)</label><input type="tel" value={studentForm.phone} onChange={(e) => setStudentForm({ ...studentForm, phone: e.target.value })} placeholder="10-digit mobile number" /></div>
                <button type="submit" className="btn full"><Plus size={16} /> Add Student</button>
              </form>
              <div style={{ borderTop: "1px solid #EEE", marginTop: "1.1rem", paddingTop: ".9rem" }}>
                <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".98rem", color: "var(--navy)", marginBottom: ".5rem" }}>Add many at once</h2>
                <p style={{ fontSize: ".78rem", color: "var(--text-soft)", marginBottom: ".6rem" }}>
                  Paste one student per line. Either just a name, or "Name, Class, Roll, Phone" per line.
                </p>
                <form onSubmit={addStudentsBulk}>
                  <div className="form-grid">
                    <div>
                      <label>Default class</label>
                      <select value={bulkClass} onChange={(e) => setBulkClass(e.target.value)}>
                        <option value="">Unassigned</option>
                        {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                    </div>
                    <div><label>Starting roll no. (optional)</label><input type="text" value={bulkStartRoll} onChange={(e) => setBulkStartRoll(e.target.value)} placeholder="e.g. 1" /></div>
                  </div>
                  <div className="field">
                    <label>Students — one per line</label>
                    <textarea rows={5} value={bulkNames} onChange={(e) => setBulkNames(e.target.value)} placeholder={"Fathima, CLASS-1, 12\nAhmed Riyas, CLASS-2, 7\nAisha"} style={{ resize: "vertical" }} />
                  </div>
                  <button type="submit" className="btn full secondary"><Plus size={16} /> Add All Students</button>
                </form>
              </div>
              <div style={{ borderTop: "1px solid #EEE", marginTop: "1.1rem", paddingTop: ".9rem" }}>
                <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".98rem", color: "var(--navy)", marginBottom: ".5rem" }}>All students</h2>
                <input type="search" value={studentListQuery} onChange={(e) => setStudentListQuery(e.target.value)} placeholder="Search name or roll..." style={{ marginBottom: ".6rem" }} />
                <div className="row-list" style={{ maxHeight: 280, overflowY: "auto" }}>
                  {studentListForManage.length === 0 && <div className="empty">No students yet.</div>}
                  {studentListForManage.map((s) =>
                    editingStudentId === s.id ? (
                      <form key={s.id} onSubmit={saveEditStudent} className="row-card" style={{ flexDirection: "column", alignItems: "stretch", gap: ".5rem" }}>
                        <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                        <div className="form-grid" style={{ marginBottom: 0 }}>
                          <select value={editForm.className} onChange={(e) => setEditForm({ ...editForm, className: e.target.value })}>
                            <option value="">Unassigned</option>
                            {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                          </select>
                          <input type="text" value={editForm.roll} onChange={(e) => setEditForm({ ...editForm, roll: e.target.value })} placeholder="Roll (optional)" />
                        </div>
                        <input type="tel" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} placeholder="Phone (optional)" />
                        <div style={{ display: "flex", gap: ".5rem" }}>
                          <button type="submit" className="btn" style={{ flex: 1, justifyContent: "center" }}><Check size={14} /> Save</button>
                          <button type="button" className="btn secondary" style={{ flex: 1, justifyContent: "center" }} onClick={cancelEditStudent}><X size={14} /> Cancel</button>
                        </div>
                      </form>
                    ) : (
                      <div key={s.id} className="row-card">
                        <div><div className="title">{s.name}</div><div className="meta">{s.className || "Unassigned"}{s.roll ? ` · Roll ${s.roll}` : ""}</div></div>
                        <div style={{ display: "flex", gap: ".4rem" }}>
                          <button className="btn secondary" onClick={() => startEditStudent(s)}><Pencil size={13} /> Edit</button>
                          <button className="btn secondary" onClick={() => deleteStudent(s)} aria-label="Remove student"><Trash2 size={13} /></button>
                        </div>
                      </div>
                    )
                  )}
                </div>
              </div>
            </Modal>
          )}

          {sheet === "bookCategories" && (
            <Modal title="Book Categories" onClose={() => setSheet(null)} wide>
              <p style={{ fontSize: ".8rem", color: "var(--text-soft)", margin: "0 0 .85rem", lineHeight: 1.45 }}>
                Short <b>code</b> (LN, HP…) stays for QR &amp; staff. Add a <b>full section name</b> so the student sidebar shows e.g. <b>LN · നോവൽ</b>.
              </p>
              <form onSubmit={addCategory} style={{ display: "flex", gap: ".5rem", alignItems: "flex-end", marginBottom: "1rem" }}>
                <div style={{ flex: 1 }}><label>New category code</label><input type="text" value={newCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} placeholder="e.g. LN" /></div>
                <button type="submit" className="btn"><Plus size={16} /> Add</button>
              </form>
              {(() => {
                const missing = missingCategoriesFromBooks();
                if (missing.length === 0) return null;
                return (
                  <div style={{ margin: "0 0 1rem", padding: ".65rem .75rem", borderRadius: 8, background: "#FFF6DD", fontSize: ".82rem", lineHeight: 1.45 }}>
                    <b>{missing.length} categories</b> are used by your books but missing from this list
                    ({missing.slice(0, 8).join(", ")}{missing.length > 8 ? "\u2026" : ""}).
                    <button type="button" className="btn full" style={{ marginTop: ".5rem" }} onClick={restoreCategoriesFromBooks}>
                      Restore {missing.length} categories
                    </button>
                  </div>
                );
              })()}
              <div className="row-list">
                {categories.map((c) => {
                  const count = books.filter((b) => b.category === c).length;
                  const meta = categoryMeta[c] || {};
                  return editingCategoryOld === c ? (
                    <form key={c} onSubmit={saveEditCategory} className="row-card" style={{ flexDirection: "column", alignItems: "stretch", gap: ".5rem" }}>
                      <div>
                        <label style={{ fontSize: ".72rem" }}>Code</label>
                        <input type="text" value={editCategoryName} onChange={(e) => setEditCategoryName(e.target.value)} required />
                      </div>
                      <div>
                        <label style={{ fontSize: ".72rem" }}>Section name (shown in student catalog)</label>
                        <input type="text" value={editCategoryLabel} onChange={(e) => setEditCategoryLabel(e.target.value)} placeholder="e.g. നോവൽ / Novels" />
                      </div>
                      <div>
                        <label style={{ fontSize: ".72rem" }}>Keywords (search, optional)</label>
                        <input type="text" value={editCategoryKeywords} onChange={(e) => setEditCategoryKeywords(e.target.value)} placeholder="novel, fiction, നോവൽ" />
                      </div>
                      <div style={{ display: "flex", gap: ".5rem" }}>
                        <button type="submit" className="btn" style={{ flex: 1, justifyContent: "center" }}><Check size={14} /> Save</button>
                        <button type="button" className="btn secondary" style={{ flex: 1, justifyContent: "center" }} onClick={cancelEditCategory}><X size={14} /> Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div key={c} className="row-card">
                      <div style={{ minWidth: 0 }}>
                        <div className="title">{c}{meta.label ? ` · ${meta.label}` : ""}</div>
                        <div className="meta">{count} book{count === 1 ? "" : "s"}{meta.keywords ? ` · ${meta.keywords}` : ""}</div>
                      </div>
                      <div style={{ display: "flex", gap: ".4rem", flexShrink: 0 }}>
                        <button className="btn secondary" onClick={() => startEditCategory(c)} aria-label="Edit category"><Pencil size={13} /></button>
                        <button className="btn secondary" onClick={() => deleteCategory(c)} aria-label="Remove category"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Modal>
          )}

          {sheet === "catalog" && (
            <Modal title="Book Catalog" onClose={() => setSheet(null)} wide>
              <div className="no-print" style={{ marginBottom: ".7rem" }}>
                <button type="button" className="btn secondary full" onClick={() => { setPrintListCategory("ALL"); setSheet("printBookList"); }}>
                  <Printer size={16} /> Print Book List (A4)
                </button>
              </div>
              <div className="field"><input type="search" value={catalogQuery} onChange={(e) => setCatalogQuery(e.target.value)} placeholder="Search books..." /></div>
              <div style={{ maxHeight: 400, overflowY: "auto", marginBottom: "1rem" }}>
                {catalogGrouped.length === 0 ? (
                  <div className="empty">No books found.</div>
                ) : (
                  catalogGrouped.map(([cat, list]) => (
                    <div key={cat} style={{ marginBottom: ".9rem" }}>
                      <h3 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".88rem", color: "var(--navy)", margin: "0 0 .4rem", borderBottom: "1px solid #EEE", paddingBottom: ".25rem" }}>
                        {cat} <span style={{ color: "var(--text-soft)", fontWeight: 400, fontSize: ".75rem" }}>({list.length})</span>
                      </h3>
                      <div className="row-list">
                        {list.map((b) =>
                          editingBookId === b.id ? (
                            <form key={b.id} onSubmit={saveEditBook} className="row-card" style={{ flexDirection: "column", alignItems: "stretch", gap: ".5rem" }}>
                              <input type="text" value={editBookForm.title} onChange={(e) => setEditBookForm({ ...editBookForm, title: e.target.value })} placeholder="Title" required />
                              <input type="text" value={editBookForm.author} onChange={(e) => setEditBookForm({ ...editBookForm, author: e.target.value })} placeholder="Author" />
                              <div className="form-grid" style={{ marginBottom: 0 }}>
                                <select value={editBookForm.category} onChange={(e) => setEditBookForm({ ...editBookForm, category: e.target.value })}>
                                  <option value="">Uncategorized</option>
                                  {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                                </select>
                                <input type="number" min="1" value={editBookForm.copies} onChange={(e) => setEditBookForm({ ...editBookForm, copies: e.target.value })} />
                              </div>
                              <input type="text" value={editBookForm.coverUrl} onChange={(e) => setEditBookForm({ ...editBookForm, coverUrl: e.target.value })} placeholder="Cover Image URL (https://...)" />
                              <textarea value={editBookForm.description} onChange={(e) => setEditBookForm({ ...editBookForm, description: e.target.value })} placeholder="Short description" rows={2} style={{ resize: "vertical" }} />
                              <div className="meta" style={{ fontSize: ".72rem" }}>Code: {b.code} (fixed)</div>
                              <div style={{ display: "flex", gap: ".5rem" }}>
                                <button type="submit" className="btn" style={{ flex: 1, justifyContent: "center" }}><Check size={14} /> Save</button>
                                <button type="button" className="btn secondary" style={{ flex: 1, justifyContent: "center" }} onClick={cancelEditBook}><X size={14} /> Cancel</button>
                              </div>
                            </form>
                          ) : (
                            <div key={b.id} className="row-card">
                              <div><div className="title">{b.title}</div><div className="meta">{b.author} · {b.code} · {b.availableCopies}/{b.totalCopies}</div></div>
                              <div style={{ display: "flex", gap: ".4rem" }}>
                                <button className="btn secondary" onClick={() => openBookDetail(b.id)} aria-label="View book details"><QrCode size={13} /></button>
                                <button className="btn secondary" onClick={() => startEditBook(b)} aria-label="Edit book"><Pencil size={13} /></button>
                                <button className="btn secondary" onClick={() => deleteBook(b)} aria-label="Remove book"><Trash2 size={13} /></button>
                              </div>
                            </div>
                          )
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
              <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: "1rem", color: "var(--navy)" }}>Add New Book</h2>
              <form onSubmit={addBook}>
                <div className="field"><label>Title</label><input type="text" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} required /></div>
                <div className="field"><label>Author</label><input type="text" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} /></div>
                <div className="field">
                  <label>Category</label>
                  <select value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })}>
                    <option value="">Uncategorized</option>
                    {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div className="form-grid">
                  <div><label>Code</label><input type="text" value={bookForm.code} onChange={(e) => setBookForm({ ...bookForm, code: e.target.value })} required /></div>
                  <div><label>Copies</label><input type="number" min="1" value={bookForm.copies} onChange={(e) => setBookForm({ ...bookForm, copies: e.target.value })} /></div>
                </div>
                <div className="field"><label>Cover Image URL (optional)</label><input type="text" value={bookForm.coverUrl} onChange={(e) => setBookForm({ ...bookForm, coverUrl: e.target.value })} placeholder="https://..." /></div>
                <div className="field"><label>Description (optional)</label><textarea value={bookForm.description} onChange={(e) => setBookForm({ ...bookForm, description: e.target.value })} rows={2} style={{ resize: "vertical" }} placeholder="Short book description" /></div>
                {bookMsg && (
                  <div style={{ margin: ".2rem 0 .6rem", padding: ".55rem .7rem", borderRadius: 8, fontSize: ".82rem", fontWeight: 600,
                    background: bookMsg.type === "ok" ? "#E8F5E1" : "#FDECEC", color: bookMsg.type === "ok" ? "#2F6B16" : "#B3261E" }}>
                    {bookMsg.text}
                  </div>
                )}
                <button type="submit" className="btn full" disabled={bookBusy}><Plus size={16} /> {bookBusy ? "Adding\u2026" : "Add Book"}</button>
              </form>
              <div style={{ borderTop: "1px solid #EEE", marginTop: "1.1rem", paddingTop: ".9rem" }}>
                <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".98rem", color: "var(--navy)", marginBottom: ".5rem" }}>Add many at once</h2>
                <p style={{ fontSize: ".78rem", color: "var(--text-soft)", marginBottom: ".6rem" }}>
                  Paste straight from Excel / Google Sheets (columns: Code, Title, Author, Copies, Category) or type comma-separated lines. Category is picked from the code prefix if left empty. Codes already in the catalog are skipped, never overwritten. Up to thousands of books can be pasted at once.
                </p>
                <form onSubmit={addBooksBulk}>
                  <div className="field">
                    <label>Category for this batch</label>
                    <select value={bulkBookCategory} onChange={(e) => setBulkBookCategory(e.target.value)}>
                      <option value="">Uncategorized</option>
                      {categories.map((c) => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="field">
                    <label>Books — one per line</label>
                    <textarea rows={6} value={bulkBooksText} onChange={(e) => setBulkBooksText(e.target.value)} placeholder={"SH21, ദേശഭക്തി, എ ബി സി, 2\nHW50, ഒരു കഥ, എക്സ് വൈ ഇസഡ്"} style={{ resize: "vertical" }} />
                  </div>
                  {bulkProgress && <div style={{ fontSize: ".82rem", fontWeight: 600, color: "var(--navy)", marginBottom: ".5rem" }}>{bulkProgress}</div>}
                  {bulkResult && (
                    <div style={{ margin: ".2rem 0 .6rem", padding: ".6rem .7rem", borderRadius: 8, fontSize: ".82rem",
                      background: bulkResult.failure ? "#FDECEC" : "#E8F5E1", color: bulkResult.failure ? "#B3261E" : "#2F6B16" }}>
                      <div style={{ fontWeight: 700 }}>
                        {bulkResult.failure ? "\u2717 Stopped: " + bulkResult.failure : "\u2713 Done"}
                      </div>
                      <div>Added {bulkResult.added} of {bulkResult.total} new books{bulkResult.skipped.length ? `, skipped ${bulkResult.skipped.length}` : ""}.</div>
                      {bulkResult.skipped.length > 0 && (
                        <div style={{ marginTop: ".3rem", color: "var(--text)", maxHeight: 120, overflowY: "auto" }}>
                          {bulkResult.skipped.slice(0, 50).map((k, i) => <div key={i}>Line {k.n}: {k.text} {"\u2014"} {k.reason}</div>)}
                          {bulkResult.skipped.length > 50 && <div>{"\u2026"}and {bulkResult.skipped.length - 50} more</div>}
                        </div>
                      )}
                    </div>
                  )}
                  <button type="submit" className="btn full secondary" disabled={bulkBusy}><Plus size={16} /> {bulkBusy ? "Adding\u2026" : "Add All Books"}</button>
                </form>
              </div>
            </Modal>
          )}

          {sheet === "classes" && (
            <Modal title="Manage Classes" onClose={() => setSheet(null)} wide>
              <form onSubmit={addClass} style={{ display: "flex", gap: ".5rem", alignItems: "flex-end", marginBottom: "1rem" }}>
                <div style={{ flex: 1 }}><label>New class name</label><input type="text" value={newClassName} onChange={(e) => setNewClassName(e.target.value)} placeholder="e.g. CLASS-7" /></div>
                <button type="submit" className="btn"><Plus size={16} /> Add</button>
              </form>
              <div className="row-list">
                {classes.map((c) => {
                  const count = students.filter((s) => s.className === c).length;
                  return editingClassOld === c ? (
                    <form key={c} onSubmit={saveEditClass} className="row-card" style={{ flexDirection: "column", alignItems: "stretch", gap: ".5rem" }}>
                      <input type="text" value={editClassName} onChange={(e) => setEditClassName(e.target.value)} required />
                      <div style={{ display: "flex", gap: ".5rem" }}>
                        <button type="submit" className="btn" style={{ flex: 1, justifyContent: "center" }}><Check size={14} /> Save</button>
                        <button type="button" className="btn secondary" style={{ flex: 1, justifyContent: "center" }} onClick={cancelEditClass}><X size={14} /> Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <div key={c} className="row-card">
                      <div><div className="title">{c}</div><div className="meta">{count} student{count === 1 ? "" : "s"}</div></div>
                      <div style={{ display: "flex", gap: ".4rem" }}>
                        <button className="btn secondary" onClick={() => startEditClass(c)} aria-label="Rename class"><Pencil size={13} /></button>
                        <button className="btn secondary" onClick={() => deleteClass(c)} aria-label="Remove class"><Trash2 size={13} /></button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Modal>
          )}

          {sheet === "dashboard" && (
            <Modal title="Dashboard" onClose={() => setSheet(null)} wide>
              <div className="grid-stats">
                <div className="stat-card"><div className="num">{totalCopies}</div><div className="label">Total Books</div></div>
                <div className="stat-card"><div className="num">{availableCopies}</div><div className="label">Available</div></div>
                <div className="stat-card"><div className="num">{activeTx.length}</div><div className="label">Currently Issued</div></div>
                <div className={`stat-card ${overdueTx.length > 0 ? "warn" : ""}`}><div className="num">{overdueTx.length}</div><div className="label">Overdue</div></div>
              </div>
              <div className="stat-card">
                <div className="label" style={{ marginBottom: ".4rem" }}>Students</div>
                <div className="num" style={{ fontSize: "1.1rem" }}>{students.length}</div>
              </div>
              <h3 className="dash-heading">📚 Most Borrowed Books</h3>
              {dashboardStats.mostBorrowed.length === 0 ? <div className="empty">No borrowing activity yet.</div> : (
                <div className="row-list">
                  {dashboardStats.mostBorrowed.map((x, i) => (
                    <div key={x.book.id} className="row-card">
                      <div className="dash-row">
                        <span className="rank">{i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}</span>
                        <div><div className="title">{x.book.title}</div><div className="meta">{x.book.code}</div></div>
                      </div>
                      <div className="due" style={{ fontWeight: 700 }}>{x.count}×</div>
                    </div>
                  ))}
                </div>
              )}
              <h3 className="dash-heading">🏆 Top Readers <span className="dash-sub">all-time</span></h3>
              {dashboardStats.topReaders.length === 0 ? <div className="empty">No borrowing activity yet.</div> : (
                <div className="row-list">
                  {dashboardStats.topReaders.map((x, i) => (
                    <div key={x.student.id} className="row-card">
                      <div className="dash-row">
                        <span className="rank">{i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}</span>
                        <div><div className="title">{x.student.name}</div><div className="meta">{x.student.className || "Unassigned"}</div></div>
                      </div>
                      <div className="due" style={{ fontWeight: 700 }}>{x.count} book{x.count === 1 ? "" : "s"}</div>
                    </div>
                  ))}
                </div>
              )}
              <h3 className="dash-heading">🎓 Most Active Class</h3>
              {dashboardStats.topClasses.length === 0 ? <div className="empty">No borrowing activity yet.</div> : (
                <div className="row-list">
                  {dashboardStats.topClasses.map(([cls, count], i) => (
                    <div key={cls} className="row-card">
                      <div className="dash-row">
                        <span className="rank">{i < 3 ? ["🥇", "🥈", "🥉"][i] : `#${i + 1}`}</span>
                        <div className="title">{cls}</div>
                      </div>
                      <div className="due" style={{ fontWeight: 700 }}>{count} book{count === 1 ? "" : "s"}</div>
                    </div>
                  ))}
                </div>
              )}
              <h3 className="dash-heading">📦 Never Borrowed <span className="dash-sub">{dashboardStats.neverBorrowed.length} of {books.length} book{books.length === 1 ? "" : "s"}</span></h3>
              {dashboardStats.neverBorrowed.length === 0 ? <div className="empty">Every book has been borrowed at least once 🎉</div> : (
                <div className="row-list">
                  {dashboardStats.neverBorrowed.slice(0, 8).map((b) => (
                    <div key={b.id} className="row-card"><div><div className="title">{b.title}</div><div className="meta">{b.code}</div></div></div>
                  ))}
                  {dashboardStats.neverBorrowed.length > 8 && <div className="empty" style={{ padding: ".6rem" }}>+{dashboardStats.neverBorrowed.length - 8} more</div>}
                </div>
              )}
            </Modal>
          )}

          {sheet === "overdue" && (
            <Modal title="Overdue Books" onClose={() => setSheet(null)} wide>
              {overdueList.length === 0 ? <div className="empty">Nothing overdue right now.</div> : (
                <div className="row-list">
                  {overdueList.map((r) => {
                    const daysLate = daysBetween(r.tx.dueDate, todayISO()) - (appSettings.graceDays || 0);
                    const fine = Math.max(0, daysLate * (appSettings.finePerDay || 0));
                    return (
                      <div key={r.tx.id} className="row-card overdue">
                        <div>
                          <div className="title">{r.book.title}</div>
                          <div className="meta">{r.student.name} ({r.student.className || "Unassigned"}){r.student.roll ? ` · Roll ${r.student.roll}` : ""}</div>
                          {fine > 0 && <div style={{ color: "var(--danger)", fontSize: ".72rem", fontWeight: 700, marginTop: ".2rem" }}>₹{fine} fine</div>}
                        </div>
                        <div style={{ display: "flex", alignItems: "center", gap: ".5rem" }}>
                          <div className="due"><Clock size={12} style={{ verticalAlign: "-2px" }} /> {daysBetween(r.tx.dueDate, todayISO())}d late</div>
                          {r.student.phone && (
                            <a href={waLink(r.student.phone, `നമസ്കാരം ${r.student.name}, "${r.book.title}" (${r.book.code}) എന്ന പുസ്തകം തിരികെ നൽകേണ്ട തീയതി ${formatDate(r.tx.dueDate)} ആയിരുന്നു. നന്ദി.`)}
                              target="_blank" rel="noopener noreferrer" className="btn secondary" style={{ padding: ".4rem .5rem" }}
                              aria-label={`WhatsApp reminder to ${r.student.name}`}
                            ><MessageCircle size={13} /></a>
                          )}
                          <button className="btn secondary" onClick={() => returnBook(r.tx.id)}><RotateCcw size={13} /> Return</button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </Modal>
          )}

          {sheet === "studentDetail" && detailStudentId && (() => {
            const dStudent = studentById(detailStudentId);
            if (!dStudent) return null;
            const dTx = transactions.filter((t) => t.studentId === detailStudentId).sort((a, b) => (a.issueDate < b.issueDate ? 1 : -1));
            return (
              <Modal title={dStudent.name} onClose={() => setSheet(null)}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", marginBottom: ".9rem" }}>
                  <Avatar name={dStudent.name} photoUrl={dStudent.photoUrl} size={84} />
                  <div style={{ display: "flex", gap: ".6rem", marginTop: ".6rem" }}>
                    <label className="btn secondary" style={{ cursor: "pointer", fontSize: ".8rem", padding: ".4rem .8rem" }}>
                      <Camera size={14} />{photoUploading ? "Uploading..." : dStudent.photoUrl ? "Change Photo" : "Add Photo"}
                      <input type="file" accept="image/*" style={{ display: "none" }} disabled={photoUploading} onChange={(e) => handlePhotoUpload(e, dStudent)} />
                    </label>
                    {dStudent.photoUrl && (
                      <button type="button" className="btn secondary" style={{ fontSize: ".8rem", padding: ".4rem .8rem" }} onClick={() => handleRemovePhoto(dStudent)}><X size={14} /> Remove</button>
                    )}
                  </div>
                  {photoError && <div className="lock-error" style={{ marginTop: ".5rem" }}>{photoError}</div>}
                </div>
                <div className="current-pick" style={{ marginBottom: ".9rem" }}>
                  <span>
                    {dStudent.className || "Unassigned"}{dStudent.roll ? ` · Roll ${dStudent.roll}` : ""}
                    {dStudent.phone ? ` · ${dStudent.phone}` : ""}
                  </span>
                  <div style={{ display: "flex", gap: ".7rem" }}>
                    <button onClick={() => startEditStudent(dStudent)}><Pencil size={12} style={{ verticalAlign: "-1px" }} /> Edit</button>
                    <button onClick={() => deleteStudent(dStudent)}><Trash2 size={12} style={{ verticalAlign: "-1px" }} /> Remove</button>
                  </div>
                </div>
                <div style={{ display: "flex", gap: ".5rem", marginBottom: "1rem" }}>
                  <button className="btn" style={{ flex: 1, justifyContent: "center" }} onClick={() => { setSelectedStudentId(dStudent.id); openIssue(); }}><BookMarked size={15} /> Issue</button>
                  <button className="btn secondary" style={{ flex: 1, justifyContent: "center" }} onClick={() => { setSelectedStudentId(dStudent.id); openReturn(); }}><RotateCcw size={15} /> Return</button>
                </div>
                <button className="btn secondary full" style={{ marginBottom: "1rem" }} onClick={() => openIdCard(dStudent.id)}><CreditCard size={15} /> Digital Library Card</button>
                {editingStudentId === dStudent.id && (
                  <form onSubmit={saveEditStudent} className="row-card" style={{ flexDirection: "column", alignItems: "stretch", gap: ".5rem", marginBottom: "1rem" }}>
                    <input type="text" value={editForm.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} required />
                    <div className="form-grid" style={{ marginBottom: 0 }}>
                      <select value={editForm.className} onChange={(e) => setEditForm({ ...editForm, className: e.target.value })}>
                        <option value="">Unassigned</option>
                        {classes.map((c) => <option key={c} value={c}>{c}</option>)}
                      </select>
                      <input type="text" value={editForm.roll} onChange={(e) => setEditForm({ ...editForm, roll: e.target.value })} placeholder="Roll (optional)" />
                    </div>
                    <input type="tel" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} placeholder="Phone (optional)" />
                    <div style={{ display: "flex", gap: ".5rem" }}>
                      <button type="submit" className="btn" style={{ flex: 1, justifyContent: "center" }}><Check size={14} /> Save</button>
                      <button type="button" className="btn secondary" style={{ flex: 1, justifyContent: "center" }} onClick={cancelEditStudent}><X size={14} /> Cancel</button>
                    </div>
                  </form>
                )}
                <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".98rem", color: "var(--navy)", marginBottom: ".5rem" }}>Book history</h2>
                {dTx.length === 0 ? <div className="empty">No books issued to this student yet.</div> : (
                  <div style={{ overflowX: "auto" }}>
                    <table>
                      <thead><tr><th>#</th><th>Book</th><th>Code</th><th>Issued</th><th>Status</th></tr></thead>
                      <tbody>
                        {dTx.map((t, i) => {
                          const book = bookById(t.bookId);
                          const overdue = !t.returnDate && t.dueDate < todayISO();
                          return (
                            <tr key={t.id}>
                              <td className="mono">{i + 1}</td>
                              <td>{book ? book.title : "—"}</td>
                              <td className="mono">{book ? book.code : "—"}</td>
                              <td className="mono">{formatDate(t.issueDate)}</td>
                              <td>
                                {t.returnDate ? <span style={{ color: "#1F8A5E", fontWeight: 700 }}>Returned {formatDate(t.returnDate)}</span>
                                  : overdue ? <span style={{ color: "var(--danger)", fontWeight: 700 }}>Overdue · due {formatDate(t.dueDate)}</span>
                                  : <span style={{ color: "var(--indigo)", fontWeight: 700 }}>Not returned · due {formatDate(t.dueDate)}</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Modal>
            );
          })()}

          {sheet === "bookDetail" && detailBookId && (() => {
            const dBook = bookById(detailBookId);
            if (!dBook) return null;
            const holders = activeTx.filter((t) => t.bookId === dBook.id).map((t) => ({ tx: t, student: studentById(t.studentId) })).filter((h) => h.student);
            const bookHistory = transactions.filter((t) => t.bookId === dBook.id).sort((a, b) => (a.issueDate < b.issueDate ? 1 : -1));
            return (
              <Modal title={dBook.title} onClose={() => setSheet(null)}>
                <div className="book-qr-wrap"><div className="book-qr-box"><QRCodeCanvas value={bookQrValue(dBook.code)} size={150} /></div></div>
                <div style={{ textAlign: "center", fontSize: ".78rem", color: "var(--text-soft)", marginBottom: "1rem" }}>
                  Scan this QR in Issue/Return to pick this book instantly.
                </div>
                <div className="current-pick" style={{ marginBottom: ".9rem" }}>
                  <span>
                    <b>{dBook.code}</b>{dBook.author ? ` · ${dBook.author}` : ""}<br />
                    <span style={{ fontSize: ".78rem", color: "var(--text-soft)" }}>{dBook.category || UNCATEGORIZED} · {dBook.availableCopies}/{dBook.totalCopies} available</span>
                  </span>
                  <div style={{ display: "flex", gap: ".7rem", flexWrap: "wrap" }}>
                    <button onClick={() => { setSheet("catalog"); startEditBook(dBook); }}><Pencil size={12} style={{ verticalAlign: "-1px" }} /> Edit</button>
                    <button onClick={() => { deleteBook(dBook); setSheet(null); }}><Trash2 size={12} style={{ verticalAlign: "-1px" }} /> Remove</button>
                  </div>
                </div>
                <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".98rem", color: "var(--navy)", marginBottom: ".4rem" }}>Currently issued to</h2>
                {holders.length === 0 ? <div className="empty" style={{ padding: ".8rem" }}>Nobody — all copies on the shelf.</div> : (
                  <div className="row-list" style={{ marginBottom: "1rem" }}>
                    {holders.map((h) => {
                      const overdue = h.tx.dueDate < todayISO();
                      return (
                        <div key={h.tx.id} className={`row-card ${overdue ? "overdue" : ""}`}>
                          <div><div className="title">{h.student.name}</div><div className="meta">{h.student.className || "Unassigned"}{h.student.roll ? ` · Roll ${h.student.roll}` : ""}</div></div>
                          <div className="due">{overdue ? "Overdue: " : "Due: "}{formatDate(h.tx.dueDate)}</div>
                        </div>
                      );
                    })}
                  </div>
                )}
                <h2 style={{ fontFamily: "'Playfair Display', 'Noto Serif Malayalam', serif", fontSize: ".98rem", color: "var(--navy)", marginBottom: ".5rem" }}>Full issue history</h2>
                {bookHistory.length === 0 ? <div className="empty">This book has never been issued.</div> : (
                  <div style={{ overflowX: "auto" }}>
                    <table>
                      <thead><tr><th>#</th><th>Student</th><th>Issued</th><th>Status</th></tr></thead>
                      <tbody>
                        {bookHistory.map((t, i) => {
                          const st = studentById(t.studentId);
                          const overdue = !t.returnDate && t.dueDate < todayISO();
                          return (
                            <tr key={t.id}>
                              <td className="mono">{i + 1}</td>
                              <td>{st ? st.name : "—"}</td>
                              <td className="mono">{formatDate(t.issueDate)}</td>
                              <td>
                                {t.returnDate ? <span style={{ color: "#1F8A5E", fontWeight: 700 }}>Returned {formatDate(t.returnDate)}</span>
                                  : overdue ? <span style={{ color: "var(--danger)", fontWeight: 700 }}>Overdue · due {formatDate(t.dueDate)}</span>
                                  : <span style={{ color: "var(--indigo)", fontWeight: 700 }}>Out · due {formatDate(t.dueDate)}</span>}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </Modal>
            );
          })()}

          {sheet === "idCard" && detailStudentId && (() => {
            const cStudent = studentById(detailStudentId);
            if (!cStudent) return null;
            return (
              <Modal title="Digital Library Card" onClose={() => setSheet(null)}>
                <div className="id-card-wrap">
                  <div className="lib-card" ref={cardRef}>
                    <div className="lib-card-top">
                      <div className="lib-card-brand-name">{appSettings.libraryName || "NMMI ISLAMIC LIBRARY"}</div>
                      <div className="lib-card-brand-sub">{appSettings.librarySubtitle || "Nandiyil Muhammed Musliyar Memorial"}</div>
                    </div>
                    <div className="lib-card-body">
                      <Avatar name={cStudent.name} photoUrl={cStudent.photoUrl} size={64} />
                      <div className="lib-card-info">
                        <div className="lib-card-name">{cStudent.name}</div>
                        <div className="lib-card-meta">{cStudent.className || "Unassigned"}{cStudent.roll ? ` · Roll ${cStudent.roll}` : ""}</div>
                      </div>
                    </div>
                    <div className="lib-card-bottom">
                      <div className="lib-card-id-label">LIBRARY MEMBER</div>
                      {cStudent.roll ? <div className="lib-card-qr-wrap"><QRCodeCanvas value={cStudent.roll} size={66} /></div>
                        : <div className="lib-card-id-label" style={{ color: "var(--danger)" }}>Add a roll no. for QR</div>}
                    </div>
                  </div>
                </div>
                <button className="btn full" style={{ marginTop: "1.1rem" }} onClick={() => downloadCard(cStudent)} disabled={cardDownloading}>
                  <Download size={16} /> {cardDownloading ? "Preparing..." : "Download as Image"}
                </button>
                <p style={{ fontSize: ".78rem", color: "var(--text-soft)", textAlign: "center", marginTop: ".6rem" }}>Save this to the student's phone, or print it out.</p>
              </Modal>
            );
          })()}

          {sheet === "promotion" && (() => {
            const countFor = (c) => students.filter((s) => s.className === c).length;
            const movingCount = classes.reduce((n, c) => n + ((promoMap[c] ?? c) !== c ? countFor(c) : 0), 0);
            return (
              <Modal title="Class Promotion" onClose={() => setSheet(null)} wide>
                <p style={{ fontSize: ".8rem", color: "var(--text-soft)", marginBottom: ".8rem", lineHeight: 1.5 }}>
                  Year-end: move every class up in one go. Nothing changes until you tap Apply, and the last promotion can be undone.
                </p>
                <div className="row-list">
                  {classes.map((c) => (
                    <div key={c} className="row-card" style={{ flexDirection: "column", alignItems: "stretch", gap: ".4rem" }}>
                      <div><div className="title">{c}</div><div className="meta">{countFor(c)} student{countFor(c) === 1 ? "" : "s"}</div></div>
                      <select value={promoMap[c] ?? c} onChange={(e) => setPromoMap({ ...promoMap, [c]: e.target.value })}>
                        <option value="">→ Unassigned (passed out)</option>
                        {classes.map((t) => <option key={t} value={t}>{t === c ? `Stay in ${t}` : `→ Move to ${t}`}</option>)}
                      </select>
                    </div>
                  ))}
                </div>
                {promoMsg && (
                  <div style={{ margin: ".8rem 0 0", fontSize: ".84rem", fontWeight: 700, color: promoMsg.startsWith("✅") || promoMsg.startsWith("↩️") ? "#1F8A5E" : "var(--danger)" }}>{promoMsg}</div>
                )}
                <button className="btn full" style={{ marginTop: "1rem" }} disabled={promoBusy || movingCount === 0} onClick={applyPromotion}>
                  <GraduationCap size={16} /> {promoBusy ? "Working..." : `Apply Promotion (${movingCount} students)`}
                </button>
                {lastPromotion && Array.isArray(lastPromotion.moves) && (
                  <button className="btn secondary full" style={{ marginTop: ".6rem" }} disabled={promoBusy} onClick={undoPromotion}>
                    <RotateCcw size={15} /> Undo last promotion ({lastPromotion.moves.length} students, {formatDate(lastPromotion.date)})
                  </button>
                )}
              </Modal>
            );
          })()}

          {sheet === "certificate" && (
            <Modal title="Monthly Certificate" onClose={() => setSheet(null)}>
              <div className="no-print">
                <div className="form-grid">
                  <div><label>Month</label><input type="month" value={certMonth} onChange={(e) => { setCertMonth(e.target.value); setCertStudentId(""); }} /></div>
                  <div>
                    <label>Student (defaults to top reader)</label>
                    <select value={certStudentId} onChange={(e) => setCertStudentId(e.target.value)}>
                      <option value="">{monthlyTopReaders[0] ? `Top reader: ${monthlyTopReaders[0].student.name}` : "No activity yet"}</option>
                      {[...students].sort((a, b) => a.name.localeCompare(b.name)).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
                {monthlyTopReaders.length > 1 && (
                  <p style={{ fontSize: ".76rem", color: "var(--text-soft)", marginBottom: ".8rem" }}>
                    Runners-up: {monthlyTopReaders.slice(1, 4).map((x) => `${x.student.name} (${x.count})`).join(", ")}
                  </p>
                )}
              </div>
              {!certStudent ? (
                <div className="empty">No borrowing activity for this month yet — pick a student above to still generate a certificate.</div>
              ) : (
                <>
                  <div className="id-card-wrap">
                    <div className="certificate" ref={certRef}>
                      <div className="cert-badge">🏆</div>
                      <div className="cert-title">Certificate of Achievement</div>
                      <div className="cert-sub">{appSettings.libraryName || "NMMI Islamic Library"}</div>
                      <div className="cert-presented">This certifies that</div>
                      <div className="cert-name">{certStudent.name}</div>
                      <div className="cert-desc">
                        has been recognized as the <b>Top Reader</b> of <span className="cert-month">{formatMonthLabel(certMonth)}</span>
                        {certCount > 0 ? <>, having borrowed <b>{certCount}</b> book{certCount === 1 ? "" : "s"} this month.</> : "."}
                      </div>
                      <div className="cert-footer">
                        <div className="cert-foot-item"><div className="cert-foot-line" />Date</div>
                        <div className="cert-foot-item"><div className="cert-foot-line" />{appSettings.librarianName || "Librarian"}</div>
                      </div>
                    </div>
                  </div>
                  <button className="btn full no-print" style={{ marginTop: "1.1rem" }} onClick={() => downloadCertificate(certStudent, certMonth)} disabled={certDownloading}>
                    <Download size={16} /> {certDownloading ? "Preparing..." : "Download as Image"}
                  </button>
                </>
              )}
            </Modal>
          )}

          {scannerTarget && (
            isDesktop && !desktopForceCamera ? (
              <DesktopScannerWaiting onClose={() => setScannerTarget(null)} onUseCamera={() => setDesktopForceCamera(true)} feedback={scanFeedback} />
            ) : (
              <Scanner onResult={handleScanResult} onClose={() => setScannerTarget(null)} feedback={scanFeedback} />
            )
          )}
        </>
      )}
    </div>
  );
}
