import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Home, ChevronDown, Search, Youtube, Instagram, Facebook, Twitter, 
  Users, FileText, TreePine, Target, Shield, Globe, MapPin, 
  Phone, Plus, Minus, Type, AlertCircle, Menu, X
} from 'lucide-react';

export default function HomePage() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [cmImageError, setCmImageError] = useState(false);
  const [dgpImageError, setDgpImageError] = useState(false);
  const [logoImageError, setLogoImageError] = useState(false);

  const toggleDropdown = (menu: string) => {
    setActiveDropdown(activeDropdown === menu ? null : menu);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Header Bar */}
      <div className="bg-blue-900 text-white text-sm py-2">
        <div className="max-w-7xl mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Link to="/" className="hover:text-blue-200">Sign In</Link>
            <Link to="/" className="hover:text-blue-200">Employees-Corner</Link>
            <Link to="/" className="hover:text-blue-200">Official Website of GoK</Link>
            <Link to="/" className="hover:text-blue-200">Corona Related Information</Link>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <Youtube className="w-4 h-4 cursor-pointer hover:text-blue-200" />
              <Instagram className="w-4 h-4 cursor-pointer hover:text-blue-200" />
              <Facebook className="w-4 h-4 cursor-pointer hover:text-blue-200" />
              <Twitter className="w-4 h-4 cursor-pointer hover:text-blue-200" />
            </div>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4" />
              <span className="font-semibold">Emergency Number: 100</span>
            </div>
            <div className="flex items-center gap-1">
              <span>Accessibility</span>
              <div className="flex items-center gap-1 ml-2">
                <button className="p-1 hover:bg-blue-800 rounded"><Plus className="w-3 h-3" /></button>
                <button className="p-1 hover:bg-blue-800 rounded"><Minus className="w-3 h-3" /></button>
                <button className="p-1 hover:bg-blue-800 rounded"><Type className="w-3 h-3" /></button>
                <button className="p-1 hover:bg-blue-800 rounded"><Type className="w-3 h-3" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-white border-b-2 border-blue-600">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-1 overflow-hidden border-2 border-blue-300">
                  {!cmImageError ? (
                    <img 
                      src="/images/cm.jpg" 
                      alt="Chief Minister"
                      className="w-full h-full object-cover rounded-full"
                      onError={() => setCmImageError(true)}
                    />
                  ) : (
                    <Users className="w-10 h-10 text-blue-600" />
                  )}
                </div>
                <p className="text-xs font-semibold mt-1">SHRI ANUMULA REVANTH REDDY</p>
                <p className="text-xs text-gray-600">Hon'ble Chief Minister</p>
              </div>
            </div>
            <div className="text-center flex-1">
              <div className="flex items-center justify-center gap-3 mb-2">
                <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center overflow-hidden border-2 border-blue-700 shadow-md">
                  {!logoImageError ? (
                    <img 
                      src="\images\Telangana_Police_Logo.png" 
                      alt="Telangana State Police Logo"
                      className="w-full h-full object-contain p-2"
                      onError={() => setLogoImageError(true)}
                    />
                  ) : (
                    <Shield className="w-12 h-12 text-white" />
                  )}
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-blue-900">Telangana State Police</h1>
                  <p className="text-sm text-gray-600">Government of Telangana</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mb-1 overflow-hidden border-2 border-blue-300">
                  {!dgpImageError ? (
                    <img 
                      src="/images/final_pic_dg.webp" 
                      alt="Director General of Police"
                      className="w-full h-full object-cover rounded-full"
                      onError={() => setDgpImageError(true)}
                    />
                  ) : (
                    <Users className="w-10 h-10 text-blue-600" />
                  )}
                </div>
                <p className="text-xs font-semibold mt-1">B.Shivadhar Reddy</p>
                <p className="text-xs text-gray-600">Director General of Police</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="bg-green-600 text-white sticky top-0 z-50 shadow-md">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <Link to="/" className="px-4 py-3 hover:bg-green-700 flex items-center gap-2">
                <Home className="w-4 h-4" />
                <span>Home</span>
              </Link>
              
              <div className="relative">
                <button 
                  onClick={() => toggleDropdown('about')}
                  className="px-4 py-3 hover:bg-green-700 flex items-center gap-1"
                >
                  About Us <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <button 
                  onClick={() => toggleDropdown('admin')}
                  className="px-4 py-3 hover:bg-green-700 flex items-center gap-1"
                >
                  Administration <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <div className="relative">
                <button 
                  onClick={() => toggleDropdown('crime')}
                  className="px-4 py-3 hover:bg-green-700 flex items-center gap-1"
                >
                  Crime <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <Link to="/login" className="px-4 py-3 hover:bg-green-700 flex items-center gap-1">
                <FileText className="w-4 h-4" />
                <span className="font-semibold">Automatic FIR</span>
              </Link>

              <div className="relative">
                <button 
                  onClick={() => toggleDropdown('citizen')}
                  className="px-4 py-3 hover:bg-green-700 flex items-center gap-1"
                >
                  Citizen Desk <ChevronDown className="w-4 h-4" />
                </button>
              </div>

              <Link to="/" className="px-4 py-3 hover:bg-green-700">Contact Us</Link>
              <Link to="/" className="px-4 py-3 hover:bg-green-700">RTI Dashboard</Link>
            </div>
            <button className="p-3 hover:bg-green-700">
              <Search className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-12 gap-6">
          {/* Left Sidebar - Citizen's Desk */}
          <div className="col-span-12 lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-4">
              <h2 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                CITIZEN's DESK
              </h2>
              <div className="space-y-2">
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <Search className="w-5 h-5 text-blue-600" />
                  <span>Recruitment</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>FIR Search</span>
                </Link>
                <Link to="/login" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded bg-blue-50">
                  <FileText className="w-5 h-5 text-green-600" />
                  <span className="font-semibold text-green-600">Automatic FIR</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <TreePine className="w-5 h-5 text-blue-600" />
                  <span>Seva Sindhu</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <Target className="w-5 h-5 text-blue-600" />
                  <span>Citizen Centric Portal</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <Shield className="w-5 h-5 text-blue-600" />
                  <span>KSP e-Lost Reports</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <span>Tenders -e Procurement-GeM</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>RTI</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <Globe className="w-5 h-5 text-blue-600" />
                  <span>Important Links</span>
                </Link>
                <Link to="/" className="flex items-center gap-3 p-2 hover:bg-blue-50 rounded">
                  <MapPin className="w-5 h-5 text-blue-600" />
                  <span>Police Station Locator</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Center Content */}
          <div className="col-span-12 lg:col-span-6">
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <div className="relative h-64 bg-gradient-to-br from-blue-500 to-green-500 rounded-lg flex items-center justify-center mb-4">
                <div className="text-center text-white">
                  <Shield className="w-24 h-24 mx-auto mb-4" />
                  <h2 className="text-2xl font-bold">Telangana State Police</h2>
                  <p className="text-lg">Serving with Integrity</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-red-100 p-4 rounded-lg text-center">
                  <h3 className="font-semibold text-red-800">Departmental Statistics</h3>
                </div>
                <div className="bg-purple-100 p-4 rounded-lg text-center">
                  <h3 className="font-semibold text-purple-800">KSP Projects & Initiatives</h3>
                </div>
                <div className="bg-yellow-100 p-4 rounded-lg text-center">
                  <h3 className="font-semibold text-yellow-800">Gallery</h3>
                </div>
                <div className="bg-green-100 p-4 rounded-lg text-center">
                  <h3 className="font-semibold text-green-800">KSP IN</h3>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow-md p-6">
              <h2 className="text-xl font-bold text-blue-900 mb-4">Welcome to Karnataka State Police</h2>
              <p className="text-gray-700 mb-4">
                The Karnataka State Police is committed to maintaining law and order, preventing crime, 
                and ensuring the safety and security of all citizens. We provide various citizen-centric 
                services through our digital platforms.
              </p>
              <div className="bg-blue-50 p-4 rounded-lg">
                <h3 className="font-semibold text-blue-900 mb-2">Quick Links</h3>
                <div className="grid grid-cols-2 gap-2">
                  <Link to="/login" className="text-blue-600 hover:underline">→ Automatic FIR Generator</Link>
                  <Link to="/" className="text-blue-600 hover:underline">→ FIR Search</Link>
                  <Link to="/" className="text-blue-600 hover:underline">→ Lost Reports</Link>
                  <Link to="/" className="text-blue-600 hover:underline">→ Police Station Locator</Link>
                </div>
              </div>
            </div>
          </div>

          {/* Right Sidebar - What's New */}
          <div className="col-span-12 lg:col-span-3">
            <div className="bg-white rounded-lg shadow-md p-4 mb-4">
              <h2 className="text-lg font-bold text-blue-900 mb-4 flex items-center gap-2">
                <AlertCircle className="w-5 h-5" />
                What's New
              </h2>
              <div className="space-y-3">
                <div className="border-l-4 border-green-500 pl-3">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">NEW</span>
                  <p className="text-sm mt-1">A comprehensive overview and updates on the new legislation.</p>
                </div>
                <div className="border-l-4 border-green-500 pl-3">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">NEW</span>
                  <p className="text-sm mt-1">Live Webcast of Police Commemoration Day Function</p>
                </div>
                <div className="border-l-4 border-green-500 pl-3">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">NEW</span>
                  <p className="text-sm mt-1">Mob violence/ Lynching Victim Compensation Scheme 2023.</p>
                </div>
                <div className="border-l-4 border-green-500 pl-3">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">NEW</span>
                  <p className="text-sm mt-1">Central Equipment Identity Register (CEIR) Portal</p>
                </div>
                <div className="border-l-4 border-green-500 pl-3">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">NEW</span>
                  <p className="text-sm mt-1">Video guide for block the stolen/lost mobile phones</p>
                </div>
                <div className="border-l-4 border-green-500 pl-3">
                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">NEW</span>
                  <p className="text-sm mt-1">e-FIR a Digital Platform for Reporting of Stolen Vehicles.</p>
                </div>
              </div>
              <button className="mt-4 text-blue-600 hover:underline text-sm">Read More →</button>
            </div>

            <div className="bg-white rounded-lg shadow-md p-4">
              <h3 className="font-semibold mb-3">Follow Us</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-blue-600">
                  <Twitter className="w-5 h-5" />
                  <span>Twitter</span>
                </div>
                <div className="flex items-center gap-2 text-red-600">
                  <Youtube className="w-5 h-5" />
                  <span>YouTube</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-gray-800 text-white mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            <div>
              <h3 className="font-bold mb-3">Disclaimer:</h3>
              <p className="text-sm text-gray-300">
                Please note that this page also provides links to the websites / web pages of Govt. 
                Ministries/Departments/Organisations. The content of these websites are owned by the 
                respective organisations and they may be contacted for any further information or suggestion
              </p>
            </div>
            <div>
              <h3 className="font-bold mb-3">Website Policies</h3>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>→ Copyright Policy</li>
                <li>→ Hyperlinking Policy</li>
                <li>→ Security Policy</li>
                <li>→ Screen Reader Access</li>
                <li>→ Guidelines</li>
                <li>→ Terms & Conditions</li>
                <li>→ Privacy Policy</li>
                <li>→ Help</li>
              </ul>
            </div>
            <div>
              <h3 className="font-bold mb-3">Visitors</h3>
              <ul className="space-y-1 text-sm text-gray-300">
                <li>→ Last Updated: {new Date().toLocaleDateString('en-GB')} {new Date().toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</li>
                <li>→ Visitors Counter : 663274</li>
                <li>→ Version: CeG/KRN 1.3</li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-6">
            <div className="text-center text-sm text-gray-300 mb-4">
              <p className="mt-2">Designed, Developed and Hosted by: Mr. Radhakrishnan P & Team© 2025, All Rights Reserved.</p>
            </div>
            <div className="flex justify-center gap-4 mb-4">
              <Youtube className="w-6 h-6 cursor-pointer hover:text-red-500" />
              <Instagram className="w-6 h-6 cursor-pointer hover:text-pink-500" />
              <Facebook className="w-6 h-6 cursor-pointer hover:text-blue-400" />
              <Twitter className="w-6 h-6 cursor-pointer hover:text-blue-400" />
            </div>
          </div>
        </div>
      </footer>

      {/* Help Chat Button */}
      <div className="fixed bottom-6 right-6">
        <div className="bg-green-600 text-white p-4 rounded-full shadow-lg cursor-pointer hover:bg-green-700">
          <Users className="w-6 h-6" />
        </div>
        <div className="absolute bottom-16 right-0 bg-white p-2 rounded-lg shadow-lg text-sm text-gray-700 whitespace-nowrap">
          May I Help You!
        </div>
      </div>
    </div>
  );
}

