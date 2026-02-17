import os
from dotenv import load_dotenv
from langchain_mistralai import ChatMistralAI
from langchain_core.tools import tool
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

load_dotenv()

@tool
def add(a: int, b: int) -> int:
    """Add two numbers"""
    return a + b

tools = [add]

llm = ChatMistralAI(model="open-mistral-7b", api_key=os.getenv("MISTRAL_API_KEY"), streaming=False)

prompt = ChatPromptTemplate.from_messages([
    ("system", "You are a helpful assistant"),
    ("human", "{input}"),
    ("placeholder", "{agent_scratchpad}"),
])

agent = create_tool_calling_agent(llm, tools, prompt)
executor = AgentExecutor(agent=agent, tools=tools, verbose=True)

print("Invoking agent...")
try:
    result = executor.invoke({"input": "What is 5 + 7?"})
    print("Result:", result)
except Exception as e:
    import traceback
    traceback.print_exc()
