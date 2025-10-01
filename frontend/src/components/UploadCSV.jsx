import React, { useState, useEffect } from "react";
import axios from "axios";
import { 
  Upload, RefreshCw, ExternalLink, Loader2,FileText,CheckCircle,XCircle,Folder,Globe,AlertCircle
} from "lucide-react";


const API_URL = (import.meta.env.VITE_API_URL) || "http://localhost:5000";

export default function UploadCSV() {
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [sites, setSites] = useState([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);


  useEffect(() => {
    fetchSites();
  }, []);

  async function fetchSites() {
    try {
      const response = await axios.get(`${API_URL}/api/sites`);
      setSites(response.data || []);
    } catch (error) {
      console.error("Failed to fetch sites:", error);
      setMessage("Error: Could not load existing sites.");
    }
  }

  async function handleUpload(e) {
    e.preventDefault();
    if (!file) {
      setMessage("Please choose a CSV file first.");
      return;
    }
    
    setIsUploading(true);
    setMessage("Uploading your file...");
    
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await axios.post(`${API_URL}/api/upload-csv`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setMessage(`Success! ${response.data.inserted || 0} sites were generated.`);
      fetchSites();
      setFile(null); 
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message;
      setMessage(`Upload failed: ${errorMessage}`);
    } finally {
      setIsUploading(false);
    }
  }

  async function handleRegenerate() {
    setIsRegenerating(true);
    setMessage("Regenerating from database...");
    try {
      const response = await axios.post(`${API_URL}/api/generate-from-db`);
      setMessage(`Successfully regenerated ${response.data.generated || 0} sites.`);
      fetchSites();
    } catch (error) {
      setMessage("Regeneration failed.");
      console.error(error);
    } finally {
      setIsRegenerating(false);
    }
  }


  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };
  
  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragOver(false);
  };
  
  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    if (droppedFile && droppedFile.type === "text/csv") {
      setFile(droppedFile);
      setMessage("");
    } else {
      setMessage("Please drop a CSV file.");
    }
  };


  const getMessageDisplay = () => {
    let icon = <AlertCircle className="w-5 h-5 text-yellow-400" />;
    let style = 'bg-yellow-900/50 border-yellow-500 text-yellow-300';
    
    if (message.toLowerCase().includes('success')) {
      icon = <CheckCircle className="w-5 h-5 text-green-400" />;
      style = 'bg-green-900/50 border-green-500 text-green-300';
    } else if (message.toLowerCase().includes('fail') || message.toLowerCase().includes('error')) {
      icon = <XCircle className="w-5 h-5 text-red-400" />;
      style = 'bg-red-900/50 border-red-500 text-red-300';
    } else if (isUploading || isRegenerating) {
      icon = <Loader2 className="w-5 h-5 animate-spin text-blue-400" />;
      style = 'bg-blue-900/50 border-blue-500 text-blue-300';
    }

    return { icon, style };
  };

  const messageDisplay = getMessageDisplay();

  return (
    <div className="bg-gray-900 text-gray-200 min-h-screen font-sans">
      <div className="max-w-4xl mx-auto p-4 sm:p-8">
        {/* Header */}
        <header className="text-center mb-10">
          <h1 className="text-4xl font-bold text-white">
            CSV Site Generator
          </h1>
          <p className="text-gray-400 mt-2">
            Upload a CSV, generate sites. Simple as that.
          </p>
        </header>

   
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 mb-8 shadow-lg">
          <form onSubmit={handleUpload}>
            <div 
              className={`relative flex flex-col items-center justify-center w-full p-8 border-2 border-dashed rounded-lg cursor-pointer transition-colors duration-300 ${
                isDragOver ? 'border-blue-500 bg-gray-700' : 'border-gray-600 hover:border-gray-500'
              }`}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            >
              <input 
                type="file" 
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                accept=".csv"
                onChange={(e) => setFile(e.target.files[0])} 
              />
              <div className="text-center">
                {file ? (
                  <>
                    <CheckCircle className="w-12 h-12 mx-auto text-green-400 mb-2" />
                    <p className="font-semibold text-white">{file.name}</p>
                    <p className="text-sm text-gray-400">File is ready to be uploaded</p>
                  </>
                ) : (
                  <>
                    <Folder className="w-12 h-12 mx-auto text-gray-500 mb-2" />
                    <p className="font-semibold text-gray-300">Drag & drop your CSV file here</p>
                    <p className="text-sm text-gray-500">or click to select a file</p>
                  </>
                )}
              </div>
            </div>

    
            <div className="flex flex-col sm:flex-row gap-4 mt-6">
              <button
                type="submit"
                disabled={!file || isUploading}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 font-semibold text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isUploading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-5 h-5" />
                    Upload & Generate
                  </>
                )}
              </button>
              
              <button
                type="button"
                onClick={handleRegenerate}
                disabled={isRegenerating}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 font-semibold text-gray-300 bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 hover:text-white disabled:bg-gray-700 disabled:text-gray-500 disabled:cursor-not-allowed transition-all duration-200"
              >
                {isRegenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Regenerating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-5 h-5" />
                    Regenerate from DB
                  </>
                )}
              </button>
            </div>
          </form>

          {message && (
            <div className={`mt-6 flex items-center gap-3 p-4 border-l-4 rounded-r-md ${messageDisplay.style}`}>
              {messageDisplay.icon}
              <span className="font-medium">{message}</span>
            </div>
          )}
        </div>


        <div className="bg-gray-800 border border-gray-700 rounded-xl p-6 shadow-lg">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">Generated Sites</h2>
            <span className="px-3 py-1 text-sm font-medium text-blue-300 bg-blue-900/50 border border-blue-500/50 rounded-full">
              {sites.length} Total
            </span>
          </div>

          {sites.length > 0 ? (
            <div className="space-y-3">
              {sites.map((site) => (
                <div 
                  key={site._id} 
                  className="flex items-center justify-between p-4 bg-gray-900/50 border border-gray-700 rounded-lg hover:border-blue-500 transition-colors"
                >
                  <div className="flex items-center gap-4">
                     <Globe className="w-5 h-5 text-gray-400"/>
                     <div>
                        <h3 className="font-semibold text-lg text-white">
                          {site.title || "Untitled Site"}
                        </h3>
                        <p className="text-sm text-gray-400">{site.domain}</p>
                     </div>
                  </div>
                  <a
                    href={`${API_URL}/sites/${site.domain}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-300 bg-gray-700 border border-gray-600 rounded-md hover:bg-gray-600 hover:text-white transition-colors"
                  >
                    Open
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 border-2 border-dashed border-gray-700 rounded-lg">
              <FileText className="w-12 h-12 mx-auto text-gray-600 mb-3" />
              <p className="text-gray-400">No sites have been generated yet.</p>
              <p className="text-sm text-gray-500">Upload a CSV to get started.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}