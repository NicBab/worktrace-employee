import React from "react";
import {
  Sparkles, MessageSquare, Cpu, BookOpen, Search, FileCode, Lightbulb,
  TrendingUp, FileText, ShieldCheck, Activity, DollarSign, ClipboardCheck,
  CheckSquare, Lock, Settings, CalendarClock, ShieldCheck as Safety,
  Calculator, PackageSearch, Truck, FileBarChart, Users, GitBranch,
  Video, FileSearch, ScanEye, Mic, AlertCircle, AlertTriangle, PackageX,
  ShieldAlert, UserX, PiggyBank, CalendarX, Wrench, FileWarning,
  TrendingDown, CalendarClock as CalendarClockIcon, Clock, UserMinus,
  ShoppingCart, Coins, Gauge, XCircle, ThumbsUp, Edit, Star, Ghost,
  Database, Filter, CheckCircle, Briefcase, FolderKanban, CalendarDays,
  ClipboardList, FileCheck, Brain, Zap, Eye, Send, Loader2,
  ChevronDown, ChevronRight, X, Plus, ArrowRight, Info, ThumbsDown,
  AlertOctagon, Bot, Command, Quote, Layers, Network, GitGraph,
} from "lucide-react";

const ICON_MAP = {
  Sparkles, MessageSquare, Cpu, BookOpen, Search, FileCode, Lightbulb,
  TrendingUp, FileText, ShieldCheck, Activity, DollarSign, ClipboardCheck,
  CheckSquare, Lock, Settings, CalendarClock, ShieldCheck: Safety,
  Calculator, PackageSearch, Truck, FileBarChart, Users, GitBranch,
  Video, FileSearch, ScanEye, Mic, AlertCircle, AlertTriangle, PackageX,
  ShieldAlert, UserX, PiggyBank, CalendarX, Wrench, FileWarning,
  TrendingDown, CalendarClock: CalendarClockIcon, Clock, UserMinus,
  ShoppingCart, Coins, Gauge, XCircle, ThumbsUp, Edit, Star, Ghost,
  Database, Filter, CheckCircle, Briefcase, FolderKanban, CalendarDays,
  ClipboardList, FileCheck, Brain, Zap, Eye, Send, Loader2,
  ChevronDown, ChevronRight, X, Plus, ArrowRight, Info, ThumbsDown,
  AlertOctagon, Bot, Command, Quote, Layers, Network, GitGraph,
};

export default function AIIcon({ name, className = "w-4 h-4" }) {
  const Icon = ICON_MAP[name] || Sparkles;
  return <Icon className={className} />;
}