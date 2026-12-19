
from google import genai
import os

api_key = os.environ.get("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key not found!")

client = genai.Client(api_key=api_key)

print("Welcome to Gemini AI Chatbot!")

while True:
    question = input("\nYou: ")

    if question.lower() == "exit":
        print("Goodbye!")
        break

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=question
    )

    print("\nGemini:", response.text)
