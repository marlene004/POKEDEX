
print('Starting diagnostic check...')
try:
    import langchain
    print(f"LangChain version: {langchain.__version__}")
except ImportError:
    print("LangChain not importable")

try:
    import langchain.agents
    print("langchain.agents ok")
    # print(dir(langchain.agents))
    if 'create_tool_calling_agent' in dir(langchain.agents):
        print("create_tool_calling_agent found in langchain.agents")
    else:
        print("create_tool_calling_agent NOT found in langchain.agents")
        
    if 'create_openai_tools_agent' in dir(langchain.agents):
        print("create_openai_tools_agent found in langchain.agents")
    else:
        print("create_openai_tools_agent NOT found in langchain.agents")
except ImportError:
    print("langchain.agents not importable")
