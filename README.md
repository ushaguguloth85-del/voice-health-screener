# 🎙️ Voice Health Screener

An AI-powered voice-driven healthcare intake assistant that conducts a conversational health screening, maintains conversation context, and generates a structured health intake report at the end of the session.

The application is designed as a lightweight conversational AI prototype for preliminary health intake. It is **not a medical diagnostic system**.

## 📌 Project Overview

The Voice Health Screener allows a user to have a conversational health intake session with an AI assistant.

The AI:

1. Greets the user.
2. Collects the patient's name.
3. Asks about the main health concern.
4. Asks about symptom duration.
5. Asks about severity.
6. Asks about associated symptoms.
7. Maintains conversation history.
8. Generates a structured health report when the call ends.

The application supports both **voice-based interaction and typed responses**.

The voice interaction uses browser speech recognition and speech synthesis, while the backend handles the AI conversation and report generation.

# 🎯 Objectives

The main objectives of this project are:

- Build a voice-driven health intake application.
- Implement real-time client-server communication.
- Maintain conversational state across multiple turns.
- Use an LLM to generate adaptive responses.
- Support English and Hindi conversational responses.
- Generate a structured health intake report.
- Handle incomplete conversations gracefully.
- Handle API failures without crashing the application.
- Provide appropriate medical safety disclaimers.

# ✨ Features

## 🗣️ Conversational AI

- AI-powered health intake assistant.
- Natural conversational flow.
- One question at a time.
- Conversation history is maintained.
- AI remembers information already provided.
- AI avoids unnecessarily repeating questions.
- Short responses optimized for voice interaction.

## 🎤 Voice Interaction

- Browser microphone access.
- Speech-to-text using browser Speech Recognition API.
- Text-to-speech using browser Speech Synthesis API.
- Voice conversation can continue turn-by-turn.
- Typed responses are also supported as a fallback.

## 🌐 Language Support

The AI prompt supports:

- English
- Hindi

The AI is instructed to respond in the language used by the user.

## 🏥 Health Intake

The application collects:

- Patient Name
- Main Symptom / Chief Complaint
- Onset and Duration
- Severity
- Associated Symptoms

## 📋 Structured Health Report

After ending the call, the application generates:

- Assessment Status
- Patient Name
- Main Concern
- Duration
- Severity
- Associated Symptoms
- Summary
- Recommended Follow-Up

## ⚠️ Incomplete Call Handling

If the user ends the call before providing enough information:

- The application does not crash.
- Missing fields display `Not Provided`.
- The report is marked `INCOMPLETE`.
- A suitable follow-up message is displayed.

## 🛡️ Medical Safety

The AI is instructed:

- Not to diagnose diseases.
- Not to prescribe medication.
- To recommend appropriate medical attention when potentially serious symptoms are mentioned.
- To behave as a preliminary intake assistant.

# 🏗️ Architecture

The application follows a client-server architecture.

```text
┌─────────────────────────────┐
│        React Frontend       │
│      localhost:5173         │
│                             │
│  ┌───────────────────────┐  │
│  │ Voice / Text Input    │  │
│  └───────────┬───────────┘  │
│              │              │
│              ▼              │
│       Socket.IO Client      │
└──────────────┬──────────────┘
               │
               │ WebSocket / Socket.IO
               ▼
┌─────────────────────────────┐
│       Node.js Backend       │
│      localhost:5000         │
│                             │
│  ┌───────────────────────┐  │
│  │ WebSocket Handler     │  │
│  │ Conversation State    │  │
│  └───────────┬───────────┘  │
│              │              │
│      ┌───────┴────────┐     │
│      ▼                ▼     │
│   LLM Service      TTS      │
│      │                    │
│      ▼                    │
│    Gemini                  │
│                             │
│  Report Service             │
│      │                      │
│      ▼                      │
│ Structured Health Report    │
└─────────────────────────────┘