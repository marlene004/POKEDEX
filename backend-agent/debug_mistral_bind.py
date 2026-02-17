import os
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI
from langchain_core.tools import tool

load_dotenv()

@tool
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b

tools = [add]

llm = ChatMistralAI(model="open-mistral-7b", api_key=os.getenv("MISTRAL_API_KEY"), streaming=False)
llm_with_tools = llm.bind_tools(tools)

print("Invoking LLM with tools...")
try:
    result = llm_with_tools.invoke("What is 5 + 7?")
    with open("debug_output.txt", "w") as f:
        f.write(f"Result: {result}\n")
        f.write(f"Tool Calls: {result.tool_calls}\n")
except Exception as e:
    import traceback
    with open("debug_output.txt", "w") as f:
        f.write(traceback.format_exc())
