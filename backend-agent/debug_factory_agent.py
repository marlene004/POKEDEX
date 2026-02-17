import os
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI
from agent_factory import create_agent
from langchain.tools import tool

load_dotenv()

@tool
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b

try:
    llm = ChatMistralAI(model="open-mistral-7b", api_key=os.getenv("MISTRAL_API_KEY"))
    print("LLM initialized")
    
    agent_executor = create_agent(llm, [add], "You are a helpful math assistant.")
    print("Agent created")
    
    print("Invoking agent...")
    result = agent_executor.invoke({"input": "What is 5 + 7?"})
    print(f"Result: {result['output']}")
except Exception as e:
    import traceback
    traceback.print_exc()
