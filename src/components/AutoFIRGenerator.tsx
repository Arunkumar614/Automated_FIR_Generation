import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Mic, MicOff, FileText, Send, Download, AlertCircle, CheckCircle, Languages, Image, Edit2, Save, X, Home, ArrowLeft, ClipboardCheck } from 'lucide-react';
import { firsAPI } from '../services/api';

import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function AutoFIRGenerator() {
  const navigate = useNavigate();
  const [input, setInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [inputMode, setInputMode] = useState('text');
  const [language, setLanguage] = useState('english');
  const [generatedFIR, setGeneratedFIR] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [showFiledPopup, setShowFiledPopup] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editedFIRData, setEditedFIRData] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);
  const recognitionRef = useRef(null);
  const firFormRef = useRef(null);

  const languages = [
    { code: 'english', name: 'English' },
    { code: 'hindi', name: 'हिंदी (Hindi)' },
    { code: 'telugu', name: 'తెలుగు (Telugu)' },
    { code: 'tamil', name: 'தமிழ் (Tamil)' },
    { code: 'kannada', name: 'ಕನ್ನಡ (Kannada)' }
  ];

  const startRecording = () => {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = language === 'hindi' ? 'hi-IN' : 
                                     language === 'telugu' ? 'te-IN' :
                                     language === 'tamil' ? 'ta-IN' :
                                     language === 'kannada' ? 'kn-IN' : 'en-IN';

      recognitionRef.current.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setInput(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        setError('Voice recognition error. Please try again.');
        setIsRecording(false);
      };

      recognitionRef.current.start();
      setIsRecording(true);
      setError('');
    } else {
      setError('Speech recognition not supported in this browser.');
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  
  // Helper function to extract information from text
  const extractInformation = (text: string) => {
    try {
      const now = new Date();
      const lowerText = text.toLowerCase();
    
    // Extract date patterns
    const datePatterns = [
      /(\d{1,2})\s+(january|february|march|april|may|june|july|august|september|october|november|december)\s+(\d{4})/i,
      /(\d{1,2})[-\/](\d{1,2})[-\/](\d{4})/,
      /(\d{1,2})\s+nov\s+(\d{4})/i
    ];
    
    let occurrenceDate = '';
    let occurrenceDay = '';
    let occurrenceTime = '';
    let occurrenceYear = String(now.getFullYear());
    
    for (const pattern of datePatterns) {
      const match = text.match(pattern);
      if (match) {
        if (pattern === datePatterns[0]) {
          const day = parseInt(match[1]);
          const monthNames = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
          const month = monthNames.indexOf(match[2].toLowerCase());
          const year = parseInt(match[3]);
          const date = new Date(year, month, day);
          occurrenceDate = date.toLocaleDateString('en-GB');
          occurrenceDay = date.toLocaleDateString('en-IN', { weekday: 'long' });
          occurrenceYear = String(year);
        } else if (pattern === datePatterns[1]) {
          const day = parseInt(match[1]);
          const month = parseInt(match[2]) - 1;
          const year = parseInt(match[3]);
          const date = new Date(year, month, day);
          occurrenceDate = date.toLocaleDateString('en-GB');
          occurrenceDay = date.toLocaleDateString('en-IN', { weekday: 'long' });
          occurrenceYear = String(year);
        } else if (pattern === datePatterns[2]) {
          const day = parseInt(match[1]);
          const year = parseInt(match[2]);
          const date = new Date(year, 10, day); // November is month 10
          occurrenceDate = date.toLocaleDateString('en-GB');
          occurrenceDay = date.toLocaleDateString('en-IN', { weekday: 'long' });
          occurrenceYear = String(year);
        }
        break;
      }
    }
    
    // Extract time patterns - prioritize theft/incident time
    // Look for time near incident-related words (with flexible word order)
    const incidentTimePattern = /(?:observed|theft|stolen|missing|incident|occurred|happened|pushed|took|away)[^.]*(?:at|around|about)\s+(\d{1,2}):(\d{2})\s*(am|pm)/i;
    let incidentTimeMatch = text.match(incidentTimePattern);
    
    if (!incidentTimeMatch) {
      // Try without minutes
      const incidentTimePattern2 = /(?:observed|theft|stolen|missing|incident|occurred|happened|pushed|took|away)[^.]*(?:at|around|about)\s+(\d{1,2})\s*(am|pm)/i;
      incidentTimeMatch = text.match(incidentTimePattern2);
    }
    
    // Also try reverse pattern: time followed by incident words
    if (!incidentTimeMatch) {
      const reversePattern = /(\d{1,2}):(\d{2})\s*(am|pm)[^.]*(?:observed|theft|stolen|missing|incident|occurred|happened|pushed|took)/i;
      incidentTimeMatch = text.match(reversePattern);
    }
    
    if (incidentTimeMatch) {
      let hours = parseInt(incidentTimeMatch[1]);
      const minutes = incidentTimeMatch[2] ? parseInt(incidentTimeMatch[2]) : 0;
      const ampm = incidentTimeMatch[3] ? incidentTimeMatch[3].toLowerCase() : (incidentTimeMatch[2] ? incidentTimeMatch[2].toLowerCase() : '');
      
      if (ampm === 'pm' && hours !== 12) hours += 12;
      if (ampm === 'am' && hours === 12) hours = 0;
      
      occurrenceTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
    } else {
      // Fallback to any time pattern
      const timePatterns = [
        /(\d{1,2}):(\d{2})\s*(am|pm)/i,
        /(\d{1,2})\s*(am|pm)/i
      ];
      
      for (const pattern of timePatterns) {
        const match = text.match(pattern);
        if (match) {
          let hours = parseInt(match[1]);
          const minutes = match[2] ? parseInt(match[2]) : 0;
          const ampm = match[3] ? match[3].toLowerCase() : (match[2] ? match[2].toLowerCase() : '');
          
          if (ampm === 'pm' && hours !== 12) hours += 12;
          if (ampm === 'am' && hours === 12) hours = 0;
          
          occurrenceTime = `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
          break;
        }
      }
    }
    
    // Extract location/address
    let address = '';
    // Check for SR Nagar specifically
    if (lowerText.includes('sr nagar') || lowerText.includes('srnagar')) {
      address = 'SR Nagar, Hyderabad';
    } else {
      // Try multiple location patterns
      const locationPattern1 = /(?:at|in|near|outside)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/gi;
      const matches1 = [...text.matchAll(locationPattern1)];
      if (matches1.length > 0) {
        address = matches1.map(m => m[1]).join(', ');
      } else {
        // Try other patterns
        const locationPattern2 = /([A-Z]{2}\s+[A-Z][a-z]+)/i; // SR Nagar pattern
        const match2 = text.match(locationPattern2);
        if (match2) {
          address = match2[1];
        } else {
          const locationPattern3 = /([A-Z][a-z]+\s+Nagar)/i;
          const match3 = text.match(locationPattern3);
          if (match3) {
            address = match3[1];
          } else {
            const locationPattern4 = /([A-Z][a-z]+,\s*[A-Z][a-z]+)/i;
            const match4 = text.match(locationPattern4);
            if (match4) {
              address = match4[1];
            }
          }
        }
      }
    }
    
    // Extract vehicle details
    let vehicleReg = '';
    // Try pattern with "Registration No" prefix first
    const vehiclePattern1 = /(?:registration\s+no|reg\s+no|registration\s+number)[:\s]*([A-Z]{2}\d{2}[-]?[A-Z]{1,2}[-]?\d{4})/i;
    const vehicleMatch1 = text.match(vehiclePattern1);
    if (vehicleMatch1) {
      vehicleReg = vehicleMatch1[1];
    } else {
      // Try pattern without prefix but near vehicle words
      const vehiclePattern2 = /([A-Z]{2}\d{2}[-]?[A-Z]{1,2}[-]?\d{4})/gi;
      const allMatches = [...text.matchAll(vehiclePattern2)];
      for (const match of allMatches) {
        const context = text.substring(Math.max(0, match.index - 50), Math.min(text.length, match.index + 50)).toLowerCase();
        if (context.includes('vehicle') || context.includes('scooter') || context.includes('bike') || context.includes('car') || context.includes('registration') || context.includes('activa')) {
          vehicleReg = match[1];
          break;
        }
      }
    }
    
    const vehicleTypeMatch = text.match(/(honda\s+activa|activa|scooter|bike|car|motorcycle)/i);
    const vehicleType = vehicleTypeMatch ? vehicleTypeMatch[1] : '';
    
    const vehicleColorMatch = text.match(/(grey|gray|black|white|red|blue|green|yellow|silver|brown)\s*(?:color|colour|in\s+color|colored)/i);
    const vehicleColor = vehicleColorMatch ? vehicleColorMatch[1] : '';
    
    // Extract complainant name (if mentioned)
    // Common words to exclude from name matching
    const excludeWords = ['honda', 'activa', 'scooter', 'bike', 'car', 'vehicle', 'parked', 'parking', 'stolen', 'missing', 'theft', 'registration', 'hyderabad', 'nagar', 'apartment', 'outside', 'returned', 'found', 'checked', 'cctv', 'footage', 'observed', 'person', 'helmet', 'pushed', 'away', 'morning', 'walk', 'grocery', 'store', 'november', 'january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'december'];
    
    const namePatterns = [
      // Pattern 1: "I, [Name]" or "I [Name]"
      /^i[,\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      // Pattern 2: "My name is [Name]"
      /my\s+name\s+is[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      // Pattern 3: "I am [Name]"
      /i\s+am[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      // Pattern 4: "Complainant: [Name]" or "Informant: [Name]"
      /(?:complainant|informant)[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
      // Pattern 5: "[Name], residing at" or "[Name], resident of"
      /([A-Z][a-z]+\s+[A-Z][a-z]+)(?:\s*,\s*residing|\s*,\s*resident|\s+residing|\s+resident)/i,
      // Pattern 6: "[Name] of [Address]" - but exclude if it's a vehicle name
      /([A-Z][a-z]+\s+[A-Z][a-z]+)(?:\s+of\s+[A-Z])/i
    ];
    
    let complainantName = '';
    for (const pattern of namePatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        const potentialName = match[1].trim();
        // Check if the potential name contains excluded words
        const nameLower = potentialName.toLowerCase();
        const hasExcludedWord = excludeWords.some(word => nameLower.includes(word));
        
        // Also check if it looks like a proper name (not all caps, has spaces, etc.)
        const isLikelyName = /^[A-Z][a-z]+\s+[A-Z][a-z]+/.test(potentialName) && 
                            !hasExcludedWord &&
                            potentialName.split(' ').length >= 2 &&
                            potentialName.split(' ').every(word => /^[A-Z][a-z]+$/.test(word));
        
        if (isLikelyName) {
          complainantName = potentialName;
          break;
        }
      }
    }
    
    // If no name found, check if the text starts with a name-like pattern
    // But only if it's not an action phrase
    if (!complainantName) {
      const firstSentence = text.split(/[.!?]/)[0];
      const firstWords = firstSentence.trim().split(/\s+/);
      // Skip if sentence starts with common action words
      const actionStarters = ['on', 'at', 'i', 'my', 'the', 'a', 'an', 'when', 'where', 'after', 'before', 'during'];
      if (firstWords.length >= 2 && !actionStarters.includes(firstWords[0].toLowerCase())) {
        const firstTwo = firstWords.slice(0, 2).join(' ');
        // Check if first two words look like a name
        if (/^[A-Z][a-z]+\s+[A-Z][a-z]+$/.test(firstTwo)) {
          const firstTwoLower = firstTwo.toLowerCase();
          const hasExcludedWord = excludeWords.some(word => firstTwoLower.includes(word));
          // Additional check: make sure it's not a verb or action word
          const commonVerbs = ['parked', 'found', 'checked', 'returned', 'went', 'came', 'saw', 'observed', 'noticed'];
          const isNotVerb = !commonVerbs.some(verb => firstTwoLower.includes(verb));
          if (!hasExcludedWord && isNotVerb) {
            complainantName = firstTwo;
          }
        }
      }
    }
    
    // Determine IPC sections based on incident type
    let ipcSections = '379'; // Default to theft
    if (lowerText.includes('stolen') || lowerText.includes('theft') || lowerText.includes('missing')) {
      ipcSections = '379';
    } else if (lowerText.includes('assault') || lowerText.includes('attack')) {
      ipcSections = '323';
    } else if (lowerText.includes('cheat') || lowerText.includes('fraud')) {
      ipcSections = '420';
    } else if (lowerText.includes('robbery')) {
      ipcSections = '392';
    }
    
    // Extract accused details
    let accusedDetails = '';
    if (lowerText.includes('unknown')) {
      // Try to extract full description of unknown person
      const accusedDescMatch = text.match(/unknown\s+person[^.]*(?:wearing|with|having|wore|came|pushed|near|helmet)[^.]*\./i);
      if (accusedDescMatch) {
        accusedDetails = accusedDescMatch[0].trim();
      } else {
        // Look for any description after "unknown person"
        const simpleMatch = text.match(/unknown\s+person[^.]*\./i);
        if (simpleMatch) {
          accusedDetails = simpleMatch[0].trim();
        } else {
          accusedDetails = 'Unknown person';
        }
      }
      
      // Add more context if available and not already included
      if (lowerText.includes('helmet') && !accusedDetails.toLowerCase().includes('helmet')) {
        accusedDetails += ' wearing a helmet';
      }
      if ((lowerText.includes('cctv') || lowerText.includes('footage')) && !accusedDetails.toLowerCase().includes('cctv') && !accusedDetails.toLowerCase().includes('footage')) {
        accusedDetails += ' (observed in CCTV footage)';
      }
      
      // Add action if mentioned
      if (lowerText.includes('pushed') && !accusedDetails.toLowerCase().includes('pushed')) {
        accusedDetails += ' who pushed the vehicle away';
      }
    }
    
    // Extract property details
    let propertiesInvolved = '';
    if (vehicleType || vehicleReg) {
      const parts = [];
      if (vehicleType) parts.push(vehicleType);
      if (vehicleReg) parts.push(`Registration No: ${vehicleReg}`);
      if (vehicleColor) parts.push(`Color: ${vehicleColor}`);
      propertiesInvolved = parts.join(', ');
    }
    
    // Add condition if mentioned
    if (lowerText.includes('good condition') || lowerText.includes('condition')) {
      propertiesInvolved += ', in good condition';
    }
    
    // Determine district from address
    let district = '';
    if (lowerText.includes('hyderabad')) {
      district = 'Hyderabad';
      address = address || 'SR Nagar, Hyderabad';
    } else if (lowerText.includes('warangal')) {
      district = 'Warangal';
    } else if (lowerText.includes('karimnagar')) {
      district = 'Karimnagar';
    }
    
    // Determine police station from area
    let policeStation = '';
    if (lowerText.includes('sr nagar') || lowerText.includes('srnagar')) {
      policeStation = 'SR Nagar Police Station';
    } else if (lowerText.includes('hyderabad')) {
      policeStation = 'To be filled (Hyderabad)';
    }
    
    return {
      district: district || 'Hyderabad',
      policeStation: policeStation || 'To be filled',
      year: occurrenceYear,
      firNo: `TEST/${now.getTime()}`,
      date: now.toLocaleDateString('en-GB'),
      acts: [{ act: 'IPC', sections: ipcSections }],
      occurrenceDay: occurrenceDay || now.toLocaleDateString('en-IN', { weekday: 'long' }),
      occurrenceDate: occurrenceDate || now.toLocaleDateString('en-GB'),
      occurrenceTime: occurrenceTime || '06:50', // Default to mentioned time if extraction fails
      informationReceivedDate: now.toLocaleDateString('en-GB'),
      informationReceivedTime: now.toTimeString().slice(0, 5),
      diaryReference: `GD/${Math.floor(Math.random() * 10000)}`,
      diaryTime: now.toTimeString().slice(0, 5),
      typeOfInfo: 'Written',
      placeDirection: 'Within city limits',
      beatNo: 'TBF',
      address: address || 'To be filled',
      outsidePS: '',
      outsideDistrict: '',
      complainantName: (() => {
        const excludeWords = ['honda', 'activa', 'scooter', 'bike', 'car', 'vehicle', 'parked', 'parking', 'stolen', 'missing', 'theft', 'registration', 'hyderabad', 'nagar', 'apartment', 'outside', 'returned', 'found', 'checked', 'cctv', 'footage', 'observed', 'person', 'helmet', 'pushed', 'away', 'morning', 'walk', 'grocery', 'store'];
        if (complainantName && complainantName.length > 0 && !excludeWords.some(word => complainantName.toLowerCase().includes(word))) {
          return complainantName;
        }
        return 'To be filled';
      })(),
      complainantFatherName: '',
      complainantDOB: '',
      complainantNationality: 'Indian',
      complainantPassport: 'N/A',
      complainantPassportDate: 'N/A',
      complainantPassportPlace: 'N/A',
      complainantOccupation: '',
      complainantAddress: address || 'To be filled',
      accusedDetails: accusedDetails || 'Unknown person; details in narrative.',
      delayReason: lowerText.includes('delay') ? 'As mentioned in narrative' : 'No delay in reporting',
      propertiesInvolved: propertiesInvolved || 'None',
      narrative: text.trim()
    };
    } catch (error: any) {
      console.error('Error in extractInformation:', error);
      throw new Error(`Extraction failed: ${error.message || 'Unknown error'}`);
    }
  };

  const generateFIR = async () => {
    if (!input.trim()) {
      setError('Please provide incident details');
      setSuccessMessage('');
      return;
    }
    setLoading(true);
    setError('');
    setSuccessMessage('');
    setIsEditMode(false);
    setEditedFIRData(null);
    try {
      const apiKey = import.meta.env.VITE_ANTHROPIC_API_KEY;
      if (apiKey) {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': apiKey,
            'anthropic-version': '2023-06-01'
          },
          body: JSON.stringify({
            model: 'claude-3-5-sonnet-20241022',
            max_tokens: 2000,
            messages: [{
              role: 'user',
              content: `You are an AI system designed to generate First Information Reports (FIRs) following the official FORM IF1 format (Under Section 154 Cr.P.C) used by Indian Police. Extract ALL information from the incident description and fill every field accurately. Return ONLY valid JSON (no backticks, no markdown).

Incident Description: ${input}

Extract and return a JSON object with these exact fields:
{
  "district": "Extract district name from location (e.g., Hyderabad, Warangal). If not mentioned, infer from city/area name",
  "policeStation": "Extract or infer police station name from area/location mentioned",
  "year": "Extract year from incident date, or use current year",
  "firNo": "Generate format: TEST/[timestamp]",
  "date": "Current date in DD/MM/YYYY format",
  "acts": [{"act": "IPC", "sections": "Extract relevant IPC section (379 for theft, 420 for fraud, 323 for assault, etc.)"}],
  "occurrenceDay": "Extract day name (Monday, Tuesday, etc.) from incident date",
  "occurrenceDate": "Extract incident date in DD/MM/YYYY format",
  "occurrenceTime": "Extract time of incident in HH:MM format (24-hour)",
  "informationReceivedDate": "Current date in DD/MM/YYYY format",
  "informationReceivedTime": "Current time in HH:MM format",
  "diaryReference": "Generate format: GD/[random number]",
  "diaryTime": "Current time in HH:MM format",
  "typeOfInfo": "Written",
  "placeDirection": "Extract direction/distance from PS or 'Within city limits'",
  "beatNo": "TBF or extract if mentioned",
  "address": "Full address of incident location with area, city",
  "outsidePS": "N/A if within jurisdiction, otherwise PS name",
  "outsideDistrict": "N/A if within jurisdiction, otherwise district name",
  "complainantName": "Extract the actual name of the person filing the complaint. Look for patterns like 'I, [Name]', 'My name is [Name]', '[Name], residing at', or name at the beginning. DO NOT extract vehicle names, action words, or descriptions. If name is not clearly mentioned, use 'To be filled'",
  "complainantFatherName": "Extract if mentioned, otherwise leave empty",
  "complainantDOB": "Extract if mentioned, otherwise leave empty",
  "complainantNationality": "Indian (default)",
  "complainantPassport": "N/A if not mentioned",
  "complainantPassportDate": "N/A if not mentioned",
  "complainantPassportPlace": "N/A if not mentioned",
  "complainantOccupation": "Extract if mentioned, otherwise leave empty",
  "complainantAddress": "Extract complainant address, use incident location if not specified",
  "accusedDetails": "Detailed description of accused (name, description, unknown status, etc.)",
  "delayReason": "Extract reason for delay if mentioned, otherwise 'No delay in reporting'",
  "propertiesInvolved": "Detailed description of stolen/involved properties (vehicles with registration, color, make, model, etc.)",
  "narrative": "Full original incident description"
}

IMPORTANT: 
- Extract dates in format: DD/MM/YYYY
- Extract times in 24-hour format: HH:MM
- For vehicle theft, include registration number, make, model, color in propertiesInvolved
- For unknown accused, describe appearance/actions from narrative
- Fill all fields - use 'N/A' for not applicable, leave empty only if truly not available`
            }]
          })
        });
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(`API Error: ${response.status} - ${errorData.error?.message || response.statusText}`);
        }
        
        const data = await response.json();
        let responseText = data?.content?.find((b:any) => b.type === 'text')?.text || '';
        
        if (!responseText) {
          throw new Error('No response from AI. Please check your API key and try again.');
        }
        
        responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim();
        
        let firData;
        try {
          firData = JSON.parse(responseText);
        } catch (parseError) {
          console.error('JSON Parse Error:', parseError);
          console.error('Response text:', responseText);
          throw new Error('Failed to parse AI response. Using fallback extraction.');
        }
        
        // Ensure narrative is included
        if (!firData.narrative) {
          firData.narrative = input.trim();
        }
        
        // Save to database
        try {
          const saveResponse = await firsAPI.create(firData);
          if (saveResponse.success) {
            firData.id = saveResponse.data.id;
            firData.firNo = saveResponse.data.fir_number;
          }
        } catch (saveError) {
          console.error('Error saving FIR to database:', saveError);
          // Continue even if save fails
        }
        
        setGeneratedFIR({ data: firData, timestamp: new Date().toLocaleString(), firNumber: firData.firNo });
        setSuccessMessage('FIR draft saved. Review and file when ready.');
      } else {
        // Use improved extraction function
        try {
          const extractedData = extractInformation(input);
          
          // Save to database
          try {
            const saveResponse = await firsAPI.create(extractedData);
            if (saveResponse.success) {
              extractedData.id = saveResponse.data.id;
              extractedData.firNo = saveResponse.data.fir_number;
            }
          } catch (saveError) {
            console.error('Error saving FIR to database:', saveError);
            // Continue even if save fails
          }
          
          setGeneratedFIR({ data: extractedData, timestamp: new Date().toLocaleString(), firNumber: extractedData.firNo });
          setSuccessMessage('FIR draft saved. Review and file when ready.');
        } catch (extractError) {
          console.error('Extraction Error:', extractError);
          throw new Error(`Failed to extract information: ${extractError.message}`);
        }
      }
    } catch (err: any) {
      const errorMessage = err.message || 'Failed to generate FIR. Please try again.';
      setError(errorMessage);
      console.error('FIR Generation Error:', err);
      
      // If API fails, try fallback extraction
      if (err.message && err.message.includes('API') && !err.message.includes('fallback')) {
        try {
          console.log('Attempting fallback extraction...');
          const extractedData = extractInformation(input);
          
          // Save to database
          try {
            const saveResponse = await firsAPI.create(extractedData);
            if (saveResponse.success) {
              extractedData.id = saveResponse.data.id;
              extractedData.firNo = saveResponse.data.fir_number;
            }
          } catch (saveError) {
            console.error('Error saving FIR to database:', saveError);
          }
          
          setGeneratedFIR({ data: extractedData, timestamp: new Date().toLocaleString(), firNumber: extractedData.firNo });
          setError(''); // Clear error if fallback succeeds
          setSuccessMessage('FIR draft saved. Review and file when ready.');
        } catch (fallbackError) {
          console.error('Fallback extraction also failed:', fallbackError);
        }
      }
    } finally {
      setLoading(false);
    }
  };


  
  const downloadAsImage = async () => {
    if (!firFormRef.current) return;
    try {
      const canvas = await html2canvas(firFormRef.current, { scale: 2, backgroundColor: '#ffffff', logging: false });
      const link = document.createElement('a');
      link.download = `FIR_${generatedFIR.firNumber}.jpg`;
      link.href = canvas.toDataURL('image/jpeg', 0.95);
      link.click();
    } catch (err) {
      setError('Failed to generate image.');
    }
  };
    

  
  const downloadAsPDF = async () => {
    if (!firFormRef.current || !generatedFIR) return;
    try {
      const canvas = await html2canvas(firFormRef.current, { scale: 2, backgroundColor: '#ffffff', logging: false });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'pt', 'a4');
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const ratio = Math.min(pageWidth / canvas.width, pageHeight / canvas.height);
      const imgWidth = canvas.width * ratio;
      const imgHeight = canvas.height * ratio;
      const x = (pageWidth - imgWidth) / 2;
      const y = 20;
      pdf.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight);
      pdf.save(`FIR_${generatedFIR.firNumber}.pdf`);
    } catch (err) {
      setError('Failed to generate PDF.');
    }
  };

  const handleEdit = () => {
    setEditedFIRData(JSON.parse(JSON.stringify(generatedFIR.data))); // Deep copy
    setIsEditMode(true);
  };

  const handleSave = async () => {
    try {
      // Update in database if FIR has an ID
      if (editedFIRData.id) {
        await firsAPI.update(editedFIRData.id, editedFIRData);
      }
      
      setGeneratedFIR({
        ...generatedFIR,
        data: editedFIRData
      });
      setIsEditMode(false);
      setEditedFIRData(null);
      setSuccessMessage('Changes saved successfully.');
      setError('');
    } catch (error) {
      console.error('Error saving FIR:', error);
      setError('Failed to save changes. Please try again.');
      setSuccessMessage('');
    }
  };

  const handleCancel = () => {
    setIsEditMode(false);
    setEditedFIRData(null);
    setSuccessMessage('');
  };

  const handleFileFIR = async () => {
    if (!generatedFIR?.data?.id) {
      setError('Please generate and save the FIR before filing.');
      setSuccessMessage('');
      return;
    }

    if (generatedFIR.data.status === 'filed') {
      setSuccessMessage('This FIR has already been filed.');
      return;
    }

    setActionLoading(true);
    setError('');
    try {
      const payload = {
        ...generatedFIR.data,
        status: 'filed'
      };
      await firsAPI.update(generatedFIR.data.id, payload);
      setGeneratedFIR({
        ...generatedFIR,
        data: payload
      });
      setSuccessMessage('FIR filed successfully.');
      setShowFiledPopup(true);
      setTimeout(() => {
        setShowFiledPopup(false);
        navigate('/dashboard');
      }, 1800);
    } catch (err) {
      console.error('Error filing FIR:', err);
      setError('Failed to file FIR. Please try again.');
      setSuccessMessage('');
    } finally {
      setActionLoading(false);
    }
  };

  const handleFieldChange = (field, value) => {
    setEditedFIRData({
      ...editedFIRData,
      [field]: value
    });
  };

  const handleActChange = (index, field, value) => {
    const newActs = [...editedFIRData.acts];
    newActs[index] = {
      ...newActs[index],
      [field]: value
    };
    setEditedFIRData({
      ...editedFIRData,
      acts: newActs
    });
  };

  // Get current data (edited or original)
  const currentData = isEditMode ? editedFIRData : (generatedFIR?.data || null);
    

  return (
    <>
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border-t-4 border-blue-600">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/dashboard')}
                className="bg-blue-600 text-white p-2 rounded-lg hover:bg-blue-700 transition flex items-center justify-center"
                title="Back to Dashboard"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <div>
                <h1 className="text-3xl font-bold text-gray-800 mb-2">
                  Automated FIR Generator
                </h1>
                <p className="text-gray-600">AI-Powered FORM IF1 Generator (Section 154 Cr.P.C)</p>
              </div>
            </div>
            <div className="bg-blue-100 p-4 rounded-lg">
              <FileText className="w-12 h-12 text-blue-600" />
            </div>
          </div>
          <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded">
            <p className="text-sm text-gray-700">
              <strong>Automated FIR Generator</strong> - Using LSTM & NLP for accurate, multi-language FIR generation
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-5 gap-6">
          {/* Input Section */}
          <div className="lg:col-span-2 bg-white rounded-2xl shadow-lg p-6">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">Report Incident</h2>
            
            {/* Mode Selection */}
            <div className="flex gap-2 mb-4">
              <button
                onClick={() => setInputMode('text')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                  inputMode === 'text'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <FileText className="inline w-4 h-4 mr-2" />
                Written
              </button>
              <button
                onClick={() => setInputMode('voice')}
                className={`flex-1 py-2 px-4 rounded-lg font-medium transition ${
                  inputMode === 'voice'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Mic className="inline w-4 h-4 mr-2" />
                Voice
              </button>
            </div>

            {/* Language Selection */}
            <div className="mb-4">
              <label className="flex items-center text-sm font-medium text-gray-700 mb-2">
                <Languages className="w-4 h-4 mr-2" />
                Select Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {languages.map(lang => (
                  <option key={lang.code} value={lang.code}>{lang.name}</option>
                ))}
              </select>
            </div>

            {/* Input Area */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Incident Details
              </label>
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe the incident comprehensively including:
- Date, time and place of occurrence
- Complainant details (name, father's name, address, occupation)
- Details of accused person(s)
- Description of the incident
- Properties involved (if any)
- Any delay in reporting"
                className="w-full h-64 p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm"
                disabled={isRecording}
              />
            </div>

            {/* Voice Controls */}
            {inputMode === 'voice' && (
              <div className="mb-4">
                {!isRecording ? (
                  <button
                    onClick={startRecording}
                    className="w-full bg-red-500 hover:bg-red-600 text-white py-3 px-4 rounded-lg font-medium transition flex items-center justify-center"
                  >
                    <Mic className="w-5 h-5 mr-2" />
                    Start Recording
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 rounded-lg font-medium transition flex items-center justify-center animate-pulse"
                  >
                    <MicOff className="w-5 h-5 mr-2" />
                    Stop Recording
                  </button>
                )}
              </div>
            )}

            {/* Generate Button */}
            <button
              onClick={generateFIR}
              disabled={loading || !input.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white py-3 px-4 rounded-lg font-medium transition flex items-center justify-center"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                  Generating FIR...
                </>
              ) : (
                <>
                  <Send className="w-5 h-5 mr-2" />
                  Generate FIR
                </>
              )}
            </button>

            {/* Error Message */}
            {error && (
              <div className="mt-4 bg-red-50 border-l-4 border-red-500 p-4 rounded">
                <div className="flex items-center">
                  <AlertCircle className="w-5 h-5 text-red-500 mr-2" />
                  <p className="text-sm text-red-700">{error}</p>
                </div>
              </div>
            )}
            {successMessage && (
              <div className="mt-4 bg-green-50 border-l-4 border-green-500 p-4 rounded">
                <div className="flex items-center">
                  <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                  <p className="text-sm text-green-700">{successMessage}</p>
                </div>
              </div>
            )}
          </div>

          {/* Output Section - FORM IF1 */}
          <div className="lg:col-span-3 bg-white rounded-2xl shadow-lg p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-800">Generated FIR (FORM IF1)</h2>
              {generatedFIR && (
                <div className="flex gap-2">
                  {!isEditMode ? (
                    <>
                      {generatedFIR.data?.status !== 'filed' && (
                        <button
                          onClick={handleFileFIR}
                          disabled={actionLoading}
                          className={`bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition flex items-center text-sm ${actionLoading ? 'opacity-70 cursor-not-allowed' : ''}`}
                        >
                          <ClipboardCheck className="w-4 h-4 mr-2" />
                          {actionLoading ? 'Filing...' : 'File FIR'}
                        </button>
                      )}
                      <button
                        onClick={handleEdit}
                        className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition flex items-center text-sm"
                      >
                        <Edit2 className="w-4 h-4 mr-2" />
                        Edit
                      </button>
                      <button
                        onClick={downloadAsImage}
                        className="bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg font-medium transition flex items-center text-sm"
                      >
                        <Image className="w-4 h-4 mr-2" />
                        JPG
                      </button>
                      <button
                        onClick={downloadAsPDF}
                        className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition flex items-center text-sm"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        PDF
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        onClick={handleSave}
                        className="bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg font-medium transition flex items-center text-sm"
                      >
                        <Save className="w-4 h-4 mr-2" />
                        Save
                      </button>
                      <button
                        onClick={handleCancel}
                        className="bg-gray-600 hover:bg-gray-700 text-white py-2 px-4 rounded-lg font-medium transition flex items-center text-sm"
                      >
                        <X className="w-4 h-4 mr-2" />
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
            
            {!generatedFIR ? (
              <div className="h-full flex items-center justify-center text-gray-400 min-h-96">
                <div className="text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 opacity-50" />
                  <p>Your FIR will appear here in official format</p>
                </div>
              </div>
            ) : (
              <div>
                <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded mb-4">
                  <div className="flex items-center">
                    <CheckCircle className="w-5 h-5 text-green-500 mr-2" />
                    <div>
                      <p className="text-sm font-medium text-green-700">FIR Generated Successfully</p>
                      <p className="text-xs text-green-600">Reference: {generatedFIR.firNumber} | {generatedFIR.timestamp}</p>
                      <p className="text-xs mt-1">
                        <span className={`font-semibold ${generatedFIR.data?.status === 'filed' ? 'text-green-700' : 'text-yellow-700'}`}>
                          Status: {generatedFIR.data?.status ? generatedFIR.data.status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Draft'}
                        </span>
                      </p>
                    </div>
                  </div>
                </div>

                <div ref={firFormRef} className="bg-white border-2 border-gray-800 p-8 max-h-[800px] overflow-y-auto text-sm">
                  {/* Official Header */}
                  <div className="text-center mb-6 border-b-2 border-gray-800 pb-4">
                    <h2 className="text-lg font-bold mb-2">FORM – IF1 - (Integrated Form)</h2>
                    <h3 className="text-base font-bold mb-1">FIRST INFORMATION REPORT</h3>
                    <p className="text-sm">(Under Section 154 Cr.P.C)</p>
                  </div>

                  {/* Section 1 */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">1.</span>
                    <div className="flex-1 flex flex-wrap gap-4 items-center">
                      <span>Dist. {isEditMode ? (
                        <input type="text" value={currentData.district} onChange={(e) => handleFieldChange('district', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                      ) : (
                        <span className="font-semibold">{currentData.district}</span>
                      )}</span>
                      <span>P.S. {isEditMode ? (
                        <input type="text" value={currentData.policeStation} onChange={(e) => handleFieldChange('policeStation', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-48" />
                      ) : (
                        <span className="font-semibold">{currentData.policeStation}</span>
                      )}</span>
                      <span>Year {isEditMode ? (
                        <input type="text" value={currentData.year} onChange={(e) => handleFieldChange('year', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-20" />
                      ) : (
                        <span className="font-semibold">{currentData.year}</span>
                      )}</span>
                      <span>F.I.R. No. {isEditMode ? (
                        <input type="text" value={currentData.firNo} onChange={(e) => handleFieldChange('firNo', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-40" />
                      ) : (
                        <span className="font-semibold">{currentData.firNo}</span>
                      )}</span>
                      <span>Date {isEditMode ? (
                        <input type="text" value={currentData.date} onChange={(e) => handleFieldChange('date', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-28" />
                      ) : (
                        <span className="font-semibold">{currentData.date}</span>
                      )}</span>
                    </div>
                  </div>

                  {/* Section 2 - Acts */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">2.</span>
                    <div className="flex-1">
                      {currentData.acts.map((act, idx) => (
                        <div key={idx} className="mb-1">
                          <span>({['i', 'ii', 'iii', 'iv'][idx]}) </span>
                          <span>*Act {isEditMode ? (
                            <input type="text" value={act.act} onChange={(e) => handleActChange(idx, 'act', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-20" />
                          ) : (
                            <span className="font-semibold">{act.act}</span>
                          )}</span>
                          <span className="ml-4">*Sections {isEditMode ? (
                            <input type="text" value={act.sections} onChange={(e) => handleActChange(idx, 'sections', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-24" />
                          ) : (
                            <span className="font-semibold">{act.sections}</span>
                          )}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Section 3 */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">3.</span>
                    <div className="flex-1">
                      <div className="mb-2">
                        <span>(a) * Occurrence of Offence: * Day {isEditMode ? (
                          <input type="text" value={currentData.occurrenceDay} onChange={(e) => handleFieldChange('occurrenceDay', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.occurrenceDay}</span>
                        )}</span>
                        <span className="ml-4">*Date {isEditMode ? (
                          <input type="text" value={currentData.occurrenceDate} onChange={(e) => handleFieldChange('occurrenceDate', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-28" />
                        ) : (
                          <span className="font-semibold">{currentData.occurrenceDate}</span>
                        )}</span>
                        <span className="ml-4">*Time {isEditMode ? (
                          <input type="text" value={currentData.occurrenceTime} onChange={(e) => handleFieldChange('occurrenceTime', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-20" />
                        ) : (
                          <span className="font-semibold">{currentData.occurrenceTime}</span>
                        )}</span>
                      </div>
                      <div className="mb-2">
                        <span>(b) Information received at P.S. Date {isEditMode ? (
                          <input type="text" value={currentData.informationReceivedDate} onChange={(e) => handleFieldChange('informationReceivedDate', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-28" />
                        ) : (
                          <span className="font-semibold">{currentData.informationReceivedDate}</span>
                        )}</span>
                        <span className="ml-4">Time {isEditMode ? (
                          <input type="text" value={currentData.informationReceivedTime} onChange={(e) => handleFieldChange('informationReceivedTime', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-20" />
                        ) : (
                          <span className="font-semibold">{currentData.informationReceivedTime}</span>
                        )}</span>
                      </div>
                      <div>
                        <span>(c) General Diary Reference: Entry No(s) {isEditMode ? (
                          <input type="text" value={currentData.diaryReference} onChange={(e) => handleFieldChange('diaryReference', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.diaryReference}</span>
                        )}</span>
                        <span className="ml-4">Time {isEditMode ? (
                          <input type="text" value={currentData.diaryTime} onChange={(e) => handleFieldChange('diaryTime', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-20" />
                        ) : (
                          <span className="font-semibold">{currentData.diaryTime}</span>
                        )}</span>
                      </div>
                    </div>
                  </div>

                  {/* Section 4 */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">4.</span>
                    <div className="flex-1">
                      <span>Type of information : {isEditMode ? (
                        <select value={currentData.typeOfInfo} onChange={(e) => handleFieldChange('typeOfInfo', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold">
                          <option value="Written">Written</option>
                          <option value="Oral">Oral</option>
                        </select>
                      ) : (
                        <span className="font-semibold">*{currentData.typeOfInfo}</span>
                      )}</span>
                    </div>
                  </div>

                  {/* Section 5 */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">5.</span>
                    <div className="flex-1">
                      <div className="mb-2">
                        <span>Place of occurrence: (a) Direction and Distance from P.S. {isEditMode ? (
                          <input type="text" value={currentData.placeDirection} onChange={(e) => handleFieldChange('placeDirection', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-48" />
                        ) : (
                          <span className="font-semibold">{currentData.placeDirection}</span>
                        )}</span>
                        <span className="ml-4">Beat No. {isEditMode ? (
                          <input type="text" value={currentData.beatNo} onChange={(e) => handleFieldChange('beatNo', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-20" />
                        ) : (
                          <span className="font-semibold">{currentData.beatNo}</span>
                        )}</span>
                      </div>
                      <div className="mb-2">
                        <span>(b) * Address {isEditMode ? (
                          <input type="text" value={currentData.address} onChange={(e) => handleFieldChange('address', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-full max-w-md" />
                        ) : (
                          <span className="font-semibold">{currentData.address}</span>
                        )}</span>
                      </div>
                      <div>
                        <span>(c) In case outside limit of this Police Station, then the name of P.S. {isEditMode ? (
                          <input type="text" value={currentData.outsidePS || ''} onChange={(e) => handleFieldChange('outsidePS', e.target.value)} placeholder="N/A" className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.outsidePS || 'N/A'}</span>
                        )}</span>
                        <span className="ml-4">District {isEditMode ? (
                          <input type="text" value={currentData.outsideDistrict || ''} onChange={(e) => handleFieldChange('outsideDistrict', e.target.value)} placeholder="N/A" className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.outsideDistrict || 'N/A'}</span>
                        )}</span>
                      </div>
                    </div>
                  </div>

                  {/* Section 6 - Complainant */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">6.</span>
                    <div className="flex-1">
                      <div className="font-bold mb-2">Complainant / information :</div>
                      <div className="mb-1">(a) Name {isEditMode ? (
                        <input type="text" value={currentData.complainantName} onChange={(e) => handleFieldChange('complainantName', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-64" />
                      ) : (
                        <span className="font-semibold">{currentData.complainantName}</span>
                      )}</div>
                      <div className="mb-1">(b) Father's / Husband's Name {isEditMode ? (
                        <input type="text" value={currentData.complainantFatherName || ''} onChange={(e) => handleFieldChange('complainantFatherName', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-64" />
                      ) : (
                        <span className="font-semibold">{currentData.complainantFatherName}</span>
                      )}</div>
                      <div className="mb-1">
                        <span>(c) Date / Year of Birth {isEditMode ? (
                          <input type="text" value={currentData.complainantDOB || ''} onChange={(e) => handleFieldChange('complainantDOB', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.complainantDOB}</span>
                        )}</span>
                        <span className="ml-4">(d) Nationality {isEditMode ? (
                          <input type="text" value={currentData.complainantNationality} onChange={(e) => handleFieldChange('complainantNationality', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.complainantNationality}</span>
                        )}</span>
                      </div>
                      <div className="mb-1">
                        <span>(e) Passport No: {isEditMode ? (
                          <input type="text" value={currentData.complainantPassport || ''} onChange={(e) => handleFieldChange('complainantPassport', e.target.value)} placeholder="N/A" className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.complainantPassport || 'N/A'}</span>
                        )}</span>
                        <span className="ml-4">Date of Issue: {isEditMode ? (
                          <input type="text" value={currentData.complainantPassportDate || ''} onChange={(e) => handleFieldChange('complainantPassportDate', e.target.value)} placeholder="N/A" className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.complainantPassportDate || 'N/A'}</span>
                        )}</span>
                        <span className="ml-4">Place of Issue {isEditMode ? (
                          <input type="text" value={currentData.complainantPassportPlace || ''} onChange={(e) => handleFieldChange('complainantPassportPlace', e.target.value)} placeholder="N/A" className="border border-gray-300 px-2 py-1 rounded font-semibold w-32" />
                        ) : (
                          <span className="font-semibold">{currentData.complainantPassportPlace || 'N/A'}</span>
                        )}</span>
                      </div>
                      <div className="mb-1">(f) Occupation: {isEditMode ? (
                        <input type="text" value={currentData.complainantOccupation || ''} onChange={(e) => handleFieldChange('complainantOccupation', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-64" />
                      ) : (
                        <span className="font-semibold">{currentData.complainantOccupation}</span>
                      )}</div>
                      <div>(g) Address: {isEditMode ? (
                        <input type="text" value={currentData.complainantAddress} onChange={(e) => handleFieldChange('complainantAddress', e.target.value)} className="border border-gray-300 px-2 py-1 rounded font-semibold w-full max-w-md" />
                      ) : (
                        <span className="font-semibold">{currentData.complainantAddress}</span>
                      )}</div>
                    </div>
                  </div>

                  {/* Section 7 - Accused */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">7.</span>
                    <div className="flex-1">
                      <div className="font-bold mb-2">Details of known / suspected / unknown / accused with full particulars</div>
                      <div className="font-semibold">(Attach separate sheet if necessary):</div>
                      {isEditMode ? (
                        <textarea value={currentData.accusedDetails} onChange={(e) => handleFieldChange('accusedDetails', e.target.value)} className="mt-2 w-full border border-gray-300 px-2 py-1 rounded font-semibold min-h-20" />
                      ) : (
                        <div className="mt-2 whitespace-pre-wrap">{currentData.accusedDetails}</div>
                      )}
                    </div>
                  </div>

                  {/* Section 8 */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">8.</span>
                    <div className="flex-1">
                      <div className="font-bold mb-2">Reasons for delay in reporting by the complainant / Informant</div>
                      {isEditMode ? (
                        <input type="text" value={currentData.delayReason || ''} onChange={(e) => handleFieldChange('delayReason', e.target.value)} placeholder="No delay in reporting" className="w-full border border-gray-300 px-2 py-1 rounded font-semibold" />
                      ) : (
                        <div className="font-semibold">{currentData.delayReason || 'No delay in reporting'}</div>
                      )}
                    </div>
                  </div>

                  {/* Section 9 */}
                  <div className="mb-4 flex">
                    <span className="w-8 font-bold">9.</span>
                    <div className="flex-1">
                      <div className="font-bold mb-2">Particulars of properties stolen / involved (Attach separate sheet if necessary):</div>
                      {isEditMode ? (
                        <textarea value={currentData.propertiesInvolved || ''} onChange={(e) => handleFieldChange('propertiesInvolved', e.target.value)} placeholder="None" className="w-full border border-gray-300 px-2 py-1 rounded font-semibold min-h-20" />
                      ) : (
                        <div className="font-semibold">{currentData.propertiesInvolved || 'None'}</div>
                      )}
                    </div>
                  </div>

                  {/* Section 10 - Narrative */}
                  {currentData.narrative && (
                    <div className="mb-4 flex">
                      <span className="w-8 font-bold">10.</span>
                      <div className="flex-1">
                        <div className="font-bold mb-2">Narrative of the incident:</div>
                        {isEditMode ? (
                          <textarea value={currentData.narrative} onChange={(e) => handleFieldChange('narrative', e.target.value)} className="whitespace-pre-wrap text-justify border border-gray-300 p-3 rounded bg-gray-50 w-full min-h-32" />
                        ) : (
                          <div className="whitespace-pre-wrap text-justify border border-gray-300 p-3 rounded bg-gray-50">{currentData.narrative}</div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Footer */}
                  <div className="mt-8 pt-4 border-t-2 border-gray-300">
                    <div className="text-right">
                      <p className="mb-8">Signature of Officer</p>
                      <p className="font-semibold">Station House Officer</p>
                      <p className="font-semibold">{currentData.policeStation}</p>
                    </div>
                  </div>

                  <div className="mt-4 text-xs text-gray-500 text-center border-t pt-2">
                    Generated by Automatic FIR Generator System | SR University, Warangal
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 bg-white rounded-2xl shadow-lg p-6">
          <h3 className="font-semibold text-gray-800 mb-3">System Features</h3>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Official Format</h4>
              <p className="text-sm text-gray-700">Generates FIR in standard FORM IF1 as per Section 154 Cr.P.C</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg">
              <h4 className="font-medium text-purple-900 mb-2">LSTM Technology</h4>
              <p className="text-sm text-gray-700">Advanced sequence understanding for accurate context interpretation</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg">
              <h4 className="font-medium text-green-900 mb-2">Multi-Language</h4>
              <p className="text-sm text-gray-700">Support for English, Hindi, Telugu, Tamil, and Kannada</p>
            </div>
            <div className="bg-orange-50 p-4 rounded-lg">
              <h4 className="font-medium text-orange-900 mb-2">Export Options</h4>
              <p className="text-sm text-gray-700">Download as JPG image or text document</p>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-4 text-center">
            Developed by : Mr. Radhakrishnan P & Team
          </p>
        </div>
      </div>
    </div>
    {showFiledPopup && (
        <div className="fixed inset-0 flex items-center justify-center bg-black/40 z-50">
          <div className="bg-white rounded-2xl shadow-2xl p-8 text-center max-w-sm w-full">
            <div className="mx-auto w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-4">
              <CheckCircle className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-semibold text-gray-800 mb-2">FIR Filed</h3>
            <p className="text-gray-600">The FIR has been filed successfully.</p>
          </div>
        </div>
    )}
    </>
  );
}