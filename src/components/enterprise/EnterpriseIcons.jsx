import React from "react";
import {
  LayoutDashboard, KeyRound, ShieldCheck, Bot, Key, Plug, Webhook, Zap, Radio, ToggleRight, Puzzle, Store, Palette, Languages, Settings, Code, ScrollText, Building2, Chrome, Shield, LogIn, Smartphone, MessageSquare, Mail, Fingerprint, FileText, Calculator, Cloud, FolderOpen, HardDrive, Calendar, Map, CreditCard, PenTool, CheckCircle, PlusCircle, UserPlus, DollarSign, AlertTriangle, Package, Truck, Clock, CalendarDays, Hand, Gauge, TrendingUp, Bell, Edit, Archive, ClipboardList, FolderKanban, Globe, BarChart3, Target, CheckSquare, Menu, FileCode, LayoutGrid, Database, Users, ChevronRight, Circle, Activity, X, Plus, Trash2, Copy, RefreshCw, ExternalLink, Play, Pause, Eye, MoreVertical, ArrowRight, Filter, Search, Save, Upload, Download, Settings2, Lock, Unlock, Server, Cpu, Network, GitBranch, Layers, Boxes, Briefcase, Globe2, Flag, Star, Check, AlertCircle, Info, AlertTriangle as Warning, ShieldAlert, Wifi, Terminal, BookOpen, FileJson, Hash, Clock3, History, Send, Repeat, Ban, ArrowUpRight, ArrowDownRight, MinusCircle, RotateCw
} from "lucide-react";

const ICON_MAP = {
  LayoutDashboard, KeyRound, ShieldCheck, Bot, Key, Plug, Webhook, Zap, Radio,
  ToggleRight, Puzzle, Store, Palette, Languages, Settings, Code, ScrollText,
  Building2, Chrome, Shield, LogIn, Smartphone, MessageSquare, Mail, Fingerprint, FileText,
  Calculator, Cloud, FolderOpen, HardDrive, Calendar, Map, CreditCard, PenTool,
  CheckCircle, PlusCircle, UserPlus, DollarSign, AlertTriangle, Package, Truck, Clock,
  CalendarDays, Hand, Gauge, TrendingUp, Bell, Edit, Archive, ClipboardList,
  FolderKanban, Globe, BarChart3, Target, CheckSquare, Menu, FileCode, LayoutGrid,
  Database, Users, ChevronRight, Circle, Activity, X, Plus, Trash2, Copy, RefreshCw,
  ExternalLink, Play, Pause, Eye, MoreVertical, ArrowRight, Filter, Search,
  Save, Upload, Download, Settings2, Lock, Unlock, Server, Cpu, Network,
  GitBranch, Layers, Boxes, Briefcase, Globe2, Flag, Star, Check, AlertCircle,
  Info, Warning, ShieldAlert, Wifi,
  Terminal, BookOpen, FileJson, Hash, Clock3, History, Send, Repeat, Ban,
  ArrowUpRight, ArrowDownRight, MinusCircle, RotateCw,
};

export function EnterpriseIcon({ name, className }) {
  const Icon = ICON_MAP[name] || Circle;
  return <Icon className={className} />;
}

export function getIcon(name) {
  return ICON_MAP[name] || Circle;
}