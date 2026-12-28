import { useState, useRef } from "react";
import { FiX, FiUpload, FiImage, FiVideo, FiTrash2 } from "react-icons/fi";
import { toast } from "react-toastify";
import axios from "axios";
import "react-toastify/dist/ReactToastify.css";
import config from "../../config/config";

const CreatePostModal = ({ userId, posts, setPosts, showPostModal, setShowPostModal }) => {
  const [postContent, setPostContent] = useState("");
  const [mediaFiles, setMediaFiles] = useState([]);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [isPosting, setIsPosting] = useState(false);
  const [activeTab, setActiveTab] = useState("post"); // 'post' or 'media'
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files);
    
    // Validate file types and sizes
    const validFiles = files.filter(file => {
      const validTypes = ['image/jpeg', 'image/png', 'image/gif', 'video/mp4', 'video/webm'];
      const maxSize = 50 * 1024 * 1024; // 50MB
      
      if (!validTypes.includes(file.type)) {
        toast.error(`Unsupported file type: ${file.type}`);
        return false;
      }
      
      if (file.size > maxSize) {
        toast.error(`File too large (max 50MB): ${file.name}`);
        return false;
      }
      
      return true;
    });

    if (validFiles.length === 0) return;

    setMediaFiles([...mediaFiles, ...validFiles]);

    const newPreviews = validFiles.map(file => ({
      url: URL.createObjectURL(file),
      type: file.type.startsWith("image") ? "image" : "video",
      name: file.name,
      size: file.size
    }));
    
    setPreviewUrls([...previewUrls, ...newPreviews]);
  };

  const removeMedia = (index) => {
    const updatedMedia = [...mediaFiles];
    const updatedPreviews = [...previewUrls];
    
    // Revoke the object URL to avoid memory leaks
    URL.revokeObjectURL(updatedPreviews[index].url);
    
    updatedMedia.splice(index, 1);
    updatedPreviews.splice(index, 1);
    
    setMediaFiles(updatedMedia);
    setPreviewUrls(updatedPreviews);
  };

  const handlePostSubmit = async (e) => {
    e.preventDefault();
    
    if (!postContent.trim() && mediaFiles.length === 0) {
      toast.warning("Please add some content or media to your post");
      return;
    }

    setIsPosting(true);

    try {
      const formData = new FormData();
      formData.append("description", postContent);
      formData.append("userId", userId);

      mediaFiles.forEach((file) => {
        formData.append("media", file);
      });

      const response = await axios.post(
        `${config.API_BASE_URL}api/jobpost/`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      // Update posts state with the new post
      setPosts([response.data, ...posts]);
      
      // Reset form
      setPostContent("");
      setMediaFiles([]);
      setPreviewUrls([]);
      setShowPostModal(false);
      
      toast.success("Post created successfully!");
    } catch (err) {
      console.error("Error creating post:", err);
      toast.error(err.response?.data?.message || "Failed to create post");
    } finally {
      setIsPosting(false);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  if (!showPostModal) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">Create Post</h2>
          <button
            onClick={() => setShowPostModal(false)}
            className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <div className="flex">
            <button
              onClick={() => setActiveTab("post")}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === "post" ? "text-indigo-600 border-b-2 border-indigo-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              Write Post
            </button>
            <button
              onClick={() => setActiveTab("media")}
              className={`flex-1 py-3 text-sm font-medium ${activeTab === "media" ? "text-indigo-600 border-b-2 border-indigo-600" : "text-gray-500 hover:text-gray-700"}`}
            >
              Media ({mediaFiles.length})
            </button>
          </div>
        </div>

        {/* Modal Content */}
        <div className="flex-1 overflow-y-auto">
          {activeTab === "post" ? (
            <div className="p-6">
              <textarea
                rows={5}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none resize-none"
                placeholder="What's on your mind?"
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
              />

              {/* Media Previews */}
              {previewUrls.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {previewUrls.map((preview, index) => (
                    <div key={index} className="relative group rounded-lg overflow-hidden border border-gray-200">
                      {preview.type === "image" ? (
                        <img
                          src={preview.url}
                          alt={`Preview ${index}`}
                          className="w-full h-32 object-cover"
                        />
                      ) : (
                        <div className="w-full h-32 bg-gray-100 flex items-center justify-center">
                          <FiVideo className="h-8 w-8 text-gray-400" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => removeMedia(index)}
                        className="absolute top-2 right-2 bg-black bg-opacity-60 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                      <div className="absolute bottom-0 left-0 right-0 bg-black bg-opacity-60 text-white p-1 text-xs truncate px-2">
                        {preview.name} ({formatFileSize(preview.size)})
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="p-6">
              {/* Upload Area */}
              <div 
                className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center cursor-pointer hover:border-indigo-500 transition-colors"
                onClick={() => fileInputRef.current.click()}
              >
                <div className="flex flex-col items-center justify-center space-y-2">
                  <FiUpload className="h-10 w-10 text-gray-400" />
                  <h3 className="text-lg font-medium text-gray-700">Upload photos or videos</h3>
                  <p className="text-sm text-gray-500">PNG, JPG, GIF, MP4 up to 50MB</p>
                  <button
                    type="button"
                    className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                  >
                    Select Files
                  </button>
                </div>
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  className="hidden"
                  multiple
                  accept="image/*,video/*"
                />
              </div>

              {/* Media List */}
              {previewUrls.length > 0 && (
                <div className="mt-6 space-y-3">
                  <h4 className="text-sm font-medium text-gray-700">Selected Media ({previewUrls.length})</h4>
                  <ul className="divide-y divide-gray-200">
                    {previewUrls.map((preview, index) => (
                      <li key={index} className="py-3 flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {preview.type === "image" ? (
                            <FiImage className="h-5 w-5 text-indigo-500" />
                          ) : (
                            <FiVideo className="h-5 w-5 text-indigo-500" />
                          )}
                          <div>
                            <p className="text-sm font-medium text-gray-900 truncate max-w-xs">{preview.name}</p>
                            <p className="text-xs text-gray-500">{formatFileSize(preview.size)}</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeMedia(index)}
                          className="text-red-500 hover:text-red-700 p-1 rounded-full hover:bg-red-50"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between bg-gray-50">
          <div className="flex space-x-2">
            <button
              type="button"
              onClick={() => fileInputRef.current.click()}
              className="p-2 text-gray-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-full"
              title="Add media"
            >
              <FiUpload className="h-5 w-5" />
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              className="hidden"
              multiple
              accept="image/*,video/*"
            />
          </div>
          
          <button
            type="button"
            onClick={handlePostSubmit}
            disabled={isPosting || (!postContent.trim() && mediaFiles.length === 0)}
            className={`px-6 py-2 rounded-lg font-medium flex items-center justify-center space-x-2 ${
              isPosting || (!postContent.trim() && mediaFiles.length === 0)
                ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700"
            }`}
          >
            {isPosting ? (
              <>
                <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span>Posting...</span>
              </>
            ) : (
              "Post Now"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostModal;