-- The MCP server keeps its OAuth state (apps, grants, tokens) in a separate database on the same server.
CREATE DATABASE wispnote_mcp OWNER wispnote;

\connect wispnote_mcp

ALTER DATABASE wispnote_mcp SET timezone TO 'UTC';
