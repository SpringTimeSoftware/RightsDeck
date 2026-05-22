import React, { memo, use, useState } from "react";
import { sendMail } from "../../services/api";
import { useUser } from "../../store/hooks";

const MessageModal = memo(({ 
  showMessageModal, 
  setShowMessageModal, 
  messageSubject, 
  setMessageSubject,
  messageContent,
  setMessageContent,
  bookData,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const userData = useUser();

  if (!showMessageModal) return null;

  const sendMessage = async (e) => {
    e.preventDefault();
    
    if (!messageSubject.trim() || !messageContent.trim()) {
      alert("Please fill in both subject and message fields.");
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
          <title>Message from BookBank</title>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
            .content { background-color: #ffffff; padding: 20px; border: 1px solid #e9ecef; border-radius: 8px; }
            .book-info { background-color: #f1f3f4; padding: 15px; border-left: 4px solid #4285f4; margin: 15px 0; }
            .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e9ecef; font-size: 12px; color: #6c757d; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h2 style="margin: 0; color: #4285f4;">Message from BookBank User</h2>
            </div>
            <div class="content">
              <h3>Subject: ${messageSubject}</h3>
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
              <p>This message was sent from BookBank platform.</p>
              <p>Please do not reply to this email directly.</p>
            </div>
          </div>
        </body>
        </html>
      `;

      const body = {
        "strEmailTo": "freshenergy@springtimesoftware.net",
        "EmailBodyData": htmlEmailBody,
        "EmailSubjectData": messageSubject,
        "TrnsType": "",
        "ActionType": "t",
        "Type": "t",
        "ExcelName": "",
        "MsgFile": "",
        "Status": "",
        "CCEmailID": "satyam@springtimesoftware.net"
      };

      // Replace this with your actual API endpoint
      const response = await sendMail(body);

      if (response.Status === "Success") {
        alert("Message sent successfully!");
        setMessageSubject("");
        setMessageContent("");
        setShowMessageModal(false);
      } else {
        throw new Error("Failed to send email");
      }
    } catch (error) {
      console.error("Error sending email:", error);
      alert("Failed to send message. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40"
      onClick={() => setShowMessageModal(false)}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-xl shadow-lg p-6 w-[90vw] max-w-md relative"
      >
        <button
          className="absolute top-2 right-2 text-black hover:text-gray-700 text-2xl"
          onClick={() => setShowMessageModal(false)}
        >
          ×
        </button>
        <h2 className="text-xl font-bold mb-4">Send Message</h2>
        <form onSubmit={sendMessage}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Subject*</label>
              <input
                type="text"
                value={messageSubject}
                onChange={(e) => setMessageSubject(e.target.value)}
                className="w-full border rounded-lg px-3 py-2"
                placeholder="Enter subject"
                required
                disabled={isLoading}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Message*</label>
              <textarea
                value={messageContent}
                onChange={(e) => setMessageContent(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 h-24"
                placeholder="Enter your message"
                required
                disabled={isLoading}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-4">
            <button
              type="button"
              onClick={() => setShowMessageModal(false)}
              className="bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors"
              disabled={isLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg transition-colors disabled:opacity-50"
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

MessageModal.displayName = 'MessageModal';

export default MessageModal;
