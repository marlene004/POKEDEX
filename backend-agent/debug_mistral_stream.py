import os
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI
from langchain_core.messages import HumanMessage

load_dotenv()

api_key = os.getenv("MISTRAL_API_KEY")

try:
    print("Initializing ChatMistralAI...")
    llm = ChatMistralAI(model="open-mistral-7b", api_key=api_key, streaming=True)
    
    print("Testing stream()...")
    messages = [HumanMessage(content="Count to 5.")]
    
    count = 0
    for chunk in llm.stream(messages):
        print(f"Chunk {count}: {chunk.content}")
        count += 1
        
    print("Stream finished successfully.")

except Exception as e:
    print("\n!!! ERROR CAUGHT !!!")
    import traceback
    traceback.print_exc()
