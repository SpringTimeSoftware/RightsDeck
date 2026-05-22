import React, { memo, use, useState } from "react";
import { sendMail } from "../../services/api";
import { useUser } from "../../store/hooks";

const SampleModal = memo(({ showSampleModal, setShowSampleModal, bookData }) => {
  const [messageContent, setMessageContent] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const userData = useUser();

  if (!showSampleModal) return null;

  const sendmail = async (e) => {
    e.preventDefault();
    
    if (!messageContent.trim()) {
      alert("Please enter a message content.");
      return;
    }

    setIsLoading(true);
    
    try {
      const htmlEmailBody = `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>Content Sample Request - BookBank</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
            .content { background-color: #ffffff; padding: 20px; border: 1px solid #e9ecef; border-radius: 8px; }
            .book-info { background-color: #f1f3f4; padding: 15px; border-left: 4px solid #28a745; margin: 15px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e9ecef; font-size: 12px; color: #6c757d; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2 style="margin: 0; color: #28a745;">Content Sample Request</h2>
            </div>
            <div class="content">
              <h3>Request for Content Sample</h3>
              ${userData ? `
              <div class="book-info">
                <h4>User Information:</h4>
                <p><strong>Name:</strong> ${userData.CustName || 'N/A'}</p>
                <p><strong>Email:</strong> ${userData.EmailID || 'N/A'}</p>
                <p><strong>Phone:</strong> ${userData.Mobile || 'N/A'}</p>
              </div>
              ` : ''}
              ${bookData ? `
              <div class="book-info">
                <h4>Book Information:</h4>
                <p><strong>Title:</strong> ${bookData.BookName || 'N/A'}</p>
                <p><strong>Author:</strong> ${bookData.Author || 'N/A'}</p>
                <p><strong>Publisher:</strong> ${bookData.PublisherName || 'N/A'}</p>
                <p><strong>ISBN:</strong> ${bookData.ISBN || 'N/A'}</p>
              </div>
              ` : ''}
              <h4>Message:</h4>
              <div style="background-color: #f8f9fa; padding: 15px; border-radius: 5px;">
                <p>${messageContent.replace(/\n/g, '<br>')}</p>
              </div>
            </div>
            <div class="footer">
              <p>This is a content sample request from BookBank platform.</p>
              <p>Please respond with the requested sample content.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const body = {
        "strEmailTo": "freshenergy@springtimesoftware.net",
        "EmailBodyData": htmlEmailBody,
        "EmailSubjectData": `Request for Content Sample - ${bookData?.BookName || 'Book'}`,
        "TrnsType": "",
        "ActionType": "t",
        "Type": "t",
        "ExcelName": "",
        "MsgFile": "",
        "Status": "",
        "CCEmailID": "satyam@springtimesoftware.net"
      };

      console.log("Sending sample request with body:", body);
      const response = await sendMail(body);
      console.log("Sample request response:", response);

      if (response.Status === "Success") {
        alert("Content sample request sent successfully!");
        setMessageContent("");
        setShowSampleModal(false);
      } else {
        console.error("Sample request failed with response:", response);
        throw new Error(`Failed to send sample request: ${response.Message || 'Unknown error'}`);
      }
    } catch (error) {
      console.error("Error sending sample request:", error);
      console.error("Error details:", error.response?.data);
      alert(`Failed to send content sample request: ${error.message}. Please try again.`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
      onClick={() => setShowSampleModal(false)}
    >
      <div
        className="bg-white rounded-xl shadow-lg p-6 w-[90vw] max-w-md relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="absolute top-3 right-3 text-gray-400 hover:text-gray-700 text-2xl"
          onClick={() => setShowSampleModal(false)}
        >
          ×
        </button>
        <h2 className="text-center text-2xl font-semibold mb-6 text-gray-700">
          Send Request
        </h2>
        <form onSubmit={sendmail}>
          <label className="block text-sm font-medium mb-1">
            Subject*
          </label>
          <input
            type="text"
            className="w-full border rounded-lg px-3 py-2 mb-4"
            value={`Request for Content Sample - ${bookData?.BookName || ""}`}
            readOnly
          />
          <label className="block text-sm font-medium mb-1">
            Message Content*
          </label>
          <textarea
            className="w-full border rounded-lg px-3 py-2 mb-6"
            rows={4}
            placeholder="Enter your message"
            value={messageContent}
            onChange={(e) => setMessageContent(e.target.value)}
            required
          />
          <div className="flex gap-4 justify-center">
            <button
              type="button"
              className="bg-red-400 hover:bg-red-500 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
              onClick={() => setShowSampleModal(false)}
              disabled={isLoading}
            >
              Close
            </button>
            <button
              type="submit"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-2 px-6 rounded-lg transition-colors disabled:opacity-50"
              disabled={isLoading}
            >
              {isLoading ? "Sending..." : "Send"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

SampleModal.displayName = 'SampleModal';

export default SampleModal;
