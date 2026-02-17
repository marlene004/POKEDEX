import os
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI

load_dotenv()

api_key = os.getenv("MISTRAL_API_KEY")
print(f"API Key present: {bool(api_key)}")

try:
    llm = ChatMistralAI(model="open-mistral-7b", api_key=api_key)
    print("LLM initialized")
    
    print("Invoking LLM...")
    response = llm.invoke("Hello, who are you?")
    print(f"Response: {response.content}")
except Exception as e:
    import traceback
    traceback.print_exc()
