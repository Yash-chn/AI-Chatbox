const chatboxPopup = document.querySelector(".chatbox-popup");
const openChatbotButton = document.getElementById("open-chatbot");
const closeChatbotButton = document.getElementById("close-chatbot");
const messageInput = document.querySelector(".message-input");
const chatBody = document.querySelector(".chat-body");
const sendMessageButton = document.getElementById("send-message");
const fileInput = document.getElementById("file-input");
const fileUploadWrapper = document.querySelector(".file-upload-wrapper");
const fileCancelButton = document.getElementById("file-cancel");
const filePreviewImg = document.querySelector(".file-upload-wrapper img");
 
// IMPORTANT: Never ship an API key inside client-side JavaScript in production.
// Anyone can open dev tools / view-source and steal it. Route requests through
// your own backend server instead, and keep the key there as an environment variable.

const API_URL = "/api/chat";

const userData = {
    message: null,
    file: {
        data: null,
        mime_type: null
    }
};
 
const createMessageElement = (content, ...classes) => {
    const div = document.createElement("div");
    div.classList.add("message", ...classes);
    div.innerHTML = content;
    return div;
};
 
const resetFileUpload = () => {
    userData.file = { data: null, mime_type: null };
    fileInput.value = "";
    filePreviewImg.src = "#";
    fileUploadWrapper.classList.remove("file-uploaded");
};
 
const generateBotResponse = async (incomingMessageDiv) => {
    const messageElement = incomingMessageDiv.querySelector(".message-text");
 
    const requestOptions = {
        method: "POST",
        headers: { "Content-type": "application/json" },
        body: JSON.stringify({
            contents: [{
                parts: [
                    { text: userData.message },
                    ...(userData.file.data ? [{ inline_data: userData.file }] : [])
                ]
            }]
        })
    };
 
    try {
        const response = await fetch(API_URL, requestOptions);
        const data = await response.json();
        if (!response.ok) throw new Error(data.error?.message || "Something went wrong");
 
        const apiResponseText = data.candidates[0].content.parts[0].text
            .replace(/\*\*(.*?)\*\*/g, "$1")
            .trim();
        messageElement.innerText = apiResponseText;
    } catch (error) {
        console.log(error);
        messageElement.innerText = error.message;
        messageElement.classList.add("error");
    } finally {
        incomingMessageDiv.classList.remove("thinking");
        chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
    }
};
 
const handleOutgoingMessage = (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;
 
    userData.message = text;
    messageInput.value = "";
 
    const hasFile = Boolean(userData.file.data);
    const messageContent = `<div class="message-text"></div>
    ${hasFile ? `<img src="data:${userData.file.mime_type};base64,${userData.file.data}" class="attachment" />` : ""}`;
 
    const outgoingMessageDiv = createMessageElement(messageContent, "user-message");
    outgoingMessageDiv.querySelector(".message-text").textContent = userData.message;
    chatBody.appendChild(outgoingMessageDiv);
    chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
 
    setTimeout(() => {
        const botContent = `<svg class="bot-avatar" xmlns="http://www.w3.org/2000/svg" width="50" height="50" fill="#000000" viewBox="0 0 256 256"><path d="M200,48H136V16a8,8,0,0,0-16,0V48H56A32,32,0,0,0,24,80V192a32,32,0,0,0,32,32H200a32,32,0,0,0,32-32V80A32,32,0,0,0,200,48ZM172,96a12,12,0,1,1-12,12A12,12,0,0,1,172,96ZM96,184H80a16,16,0,0,1,0-32H96ZM84,120a12,12,0,1,1,12-12A12,12,0,0,1,84,120Zm60,64H112V152h32Zm32,0H160V152h16a16,16,0,0,1,0,32Z"></path></svg>
                <div class="message-text">
                    <div class="thinking-indicator">
                        <div class="dot"></div>
                        <div class="dot"></div>
                        <div class="dot"></div>
                    </div>
                </div>`;
 
        const incomingMessageDiv = createMessageElement(botContent, "bot-message", "thinking");
        chatBody.appendChild(incomingMessageDiv);
        chatBody.scrollTo({ top: chatBody.scrollHeight, behavior: "smooth" });
        generateBotResponse(incomingMessageDiv);
    }, 600);
 
    resetFileUpload();
};
 
messageInput.addEventListener("keydown", (e) => {
    const userMessage = e.target.value.trim();
    if (e.key === "Enter" && !e.shiftKey && userMessage) {
        handleOutgoingMessage(e);
    }
});
 
fileInput.addEventListener("change", () => {
    const file = fileInput.files[0];
    if (!file) return;
 
    const reader = new FileReader();
 
    reader.onload = (e) => {
        const base64String = e.target.result.split(",")[1];
 
        userData.file = {
            data: base64String,
            mime_type: file.type
        };
 
        filePreviewImg.src = e.target.result;
        fileUploadWrapper.classList.add("file-uploaded");
    };
 
    reader.readAsDataURL(file);
});
 
fileCancelButton.addEventListener("click", resetFileUpload);
 
sendMessageButton.addEventListener("click", (e) => handleOutgoingMessage(e));
document.querySelector("#file-upload").addEventListener("click", () => fileInput.click());
 
closeChatbotButton.addEventListener("click", () => {
    chatboxPopup.classList.add("hidden");
    openChatbotButton.classList.add("show");
});
 
openChatbotButton.addEventListener("click", () => {
    chatboxPopup.classList.remove("hidden");
    openChatbotButton.classList.remove("show");
});