import os
from dotenv import load_dotenv
from langchain_mistralai.chat_models import ChatMistralAI
from langchain_core.tools import tool
from langchain.agents import AgentExecutor, create_tool_calling_agent, create_openai_tools_agent
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

@tool
def add(a: int, b: int) -> int:
    """Adds a and b."""
    return a + b

tools = [add]

llm = ChatMistralAI(model="open-mistral-7b", api_key=os.getenv("MISTRAL_API_KEY"))

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant"),
    ("human", "{input}"),
    ("placeholder", "{agent_scratchpad}"),
])

print("--- Testing create_tool_calling_agent ---")
try:
    agent = create_tool_calling_agent(llm, tools, prompt)
    executor = AgentExecutor(agent=agent, tools=tools, verbose=True)
    result = executor.invoke({"input": "What is 1 + 1?"})
    print("Result:", result)
except Exception as e:
    print("Error with create_tool_calling_agent:")
    print(e)

print("\n--- Testing create_openai_tools_agent (current impl) ---")
try:
    agent = create_openai_tools_agent(llm, tools, prompt)
    executor = AgentExecutor(agent=agent, tools=tools, verbose=True)
    result = executor.invoke({"input": "What is 2 + 2?"})
    print("Result:", result)
except Exception as e:
    print("Error with create_openai_tools_agent:")
    print(e)
