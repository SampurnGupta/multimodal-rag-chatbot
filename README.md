# Multimodal RAG Chatbot

A **Multimodal Retrieval-Augmented Generation (RAG) Chatbot** that can ingest knowledge from multiple sources and answer questions using semantic search and LLM reasoning.

Supports ingestion from:

* Text
* Web URLs
* Images (OCR)
* PDF documents
* DOCX documents

The system stores embeddings in a vector database and retrieves relevant chunks to generate context-aware responses.

<img width="1917" height="970" alt="image" src="https://github.com/user-attachments/assets/f2c09dbd-a967-402b-8ced-522c1aa7dea0" />

---

# Architecture

User Query
↓
Embedding (Ollama)
↓
Vector Search (ChromaDB)
↓
Relevant Context Retrieval
↓
LLM Reasoning (Groq)
↓
Streaming Response

---

# Tech Stack

Frontend

* HTML
* TailwindCSS
* Vanilla JavaScript

Backend

* Node.js
* Express

AI Components

* Ollama (Embeddings)
* Groq API (LLM)

Vector Database

* ChromaDB

Document Processing

* PDF.js
* Mammoth.js
* Tesseract.js (OCR)

---

# Features

* Streaming AI responses
* Source citations in answers
* Knowledge base sidebar
* Document ingestion (PDF / DOCX / TXT)
* Image text extraction via OCR
* URL content scraping
* Dark cyberpunk themed UI

---

# Project Structure

```
multimodal-rag-chatbot
│
├── backend
│   ├── server.js
│   ├── ingest.js
│   ├── ingestUrl.js
│   ├── retrieve.js
│   ├── embed.js
│   ├── llm.js
│   └── chunk.js
│
├── frontend
│   └── index.html
│
├── chroma_data
│
├── requirements.txt
├── package.json
└── README.md
```

---

# Setup Instructions

## 1. Clone the repository

```
git clone https://github.com/yourusername/multimodal-rag-chatbot.git
cd multimodal-rag-chatbot
```

---

## 2. Install Node dependencies

```
npm install
```

---

## 3. Setup Python environment

Create a virtual environment:

```
python -m venv venv
```

Activate it:

Windows

```
venv\Scripts\activate
```

Install dependencies:

```
pip install -r requirements.txt
```

---

## 4. Start ChromaDB

```
chroma run --path ./chroma_data
```

Chroma will run on:

```
http://localhost:8000
```

---

## 5. Install Ollama & start the embedding service

Download and install:

https://ollama.com

Pull the embedding model:

```
ollama pull nomic-embed-text
```

Start the Ollama server (required every session unless the Ollama tray app is running):

```
ollama serve
```

> **Note (Windows):** If you see the Ollama icon in your system tray, it is already running — you do not need to run `ollama serve` manually.

---

## 6. Create environment variables

Create `.env`

```
GROQ_API_KEY=your_api_key_here
```

---

## 7. Start the backend

```
node backend/server.js
```

Server runs on:

```
http://localhost:3000
```

---

## 8. Launch frontend

Open:

```
frontend/index.html
```

in your browser.

---

# Example Usage

### Ingest Text

Paste knowledge directly into the interface and store it in the vector database.

### Ingest URL

Provide a webpage URL to scrape and embed its content.

### Upload Files

Upload PDF, DOCX, or TXT files to build a knowledge base.

### Chat

Ask questions and receive context-aware answers with source citations.

---

# Example Query

User:

```
What is Retrieval Augmented Generation?
```

Assistant:

```
RAG stands for Retrieval Augmented Generation.

Sources:
rag_notes.pdf
wikipedia_article
```

---

# Future Improvements

* Improved YouTube transcript ingestion
* Semantic document clustering
* Persistent user sessions
* Vector database visualization
* Deployment on cloud infrastructure
