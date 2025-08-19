# Financial Graph Monorepo

A monorepo containing n8n custom nodes and a backend service for financial data processing, featuring document analysis, graph-based relationships, and intelligent search capabilities.

## Packages

- **@financial-graph/backend** - Express/TypeScript backend API service
- **@financial-graph/nodes-financial** - Custom n8n nodes for financial workflows

## Features

- **n8n Integration**: Custom nodes for Google Drive, Notion, QuickBooks, and banking APIs
- **Document Processing**: Automatic extraction and classification of financial documents
- **Graph Database**: Memgraph-powered relationship mapping between financial entities
- **Smart Search**: Meilisearch with typo-tolerance and faceted filtering
- **Embeddings**: Vector search capabilities for semantic document retrieval
- **Queue System**: Scalable processing with Bull queues

## Quick Start

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Set up environment:**
```bash
cp packages/backend/.env.example packages/backend/.env
# Edit .env with your configuration
```

3. **Build n8n custom nodes:**
```bash
npm run build --workspace=@financial-graph/nodes-financial
```

4. **Start services:**
```bash
# Start Docker services (databases, n8n, etc.)
npm run docker:up

# Wait for services to be ready (check logs)
npm run docker:logs

# Start the backend server in development mode
npm run dev
```

5. **Access services:**
- Backend API: http://localhost:3001
- n8n: http://localhost:5678
- Memgraph Lab: http://localhost:3000
- Meilisearch: http://localhost:7700
- MinIO Console: http://localhost:9001

## Project Structure

```
financial-graph-monorepo/
├── packages/
│   ├── backend/               # Backend API service
│   │   ├── src/
│   │   │   ├── config/       # Database connections
│   │   │   ├── middleware/   # Express middleware
│   │   │   ├── routes/       # API routes
│   │   │   ├── services/     # Business logic
│   │   │   └── utils/        # Utilities
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── nodes-financial/       # n8n custom nodes
│       ├── nodes/
│       │   ├── GoogleDrive/
│       │   ├── Notion/
│       │   ├── QuickBooks/
│       │   ├── Banking/
│       │   ├── DocumentProcessor/
│       │   └── GraphDatabase/
│       ├── credentials/
│       ├── package.json
│       └── tsconfig.json
│
├── docker-compose.yml
├── package.json              # Root workspace configuration
└── README.md
```

## Custom n8n Nodes

The `@financial-graph/nodes-financial` package includes:

### Data Source Nodes
- **Google Drive Financial** - Access and process documents from Google Drive
- **Notion Financial** - Extract data from Notion databases
- **QuickBooks Financial** - Retrieve financial reports and transactions
- **Banking Financial** - Connect to banking APIs

### Processing Nodes
- **Document Processor** - Extract text, classify documents, extract entities
- **Graph Database** - Create nodes, relationships, and run Cypher queries

### Using Custom Nodes in n8n

1. Build the nodes: `npm run build --workspace=@financial-graph/nodes-financial`
2. The nodes will appear in n8n under the "Financial" category
3. Configure credentials for each service
4. Create workflows combining data sources with processing nodes

## API Endpoints

### Documents
- `POST /api/documents/upload` - Upload a document for processing
- `GET /api/documents/:id/status` - Check processing status
- `GET /api/documents` - List all documents

### Search
- `POST /api/search/documents` - Search documents
- `POST /api/search/entities` - Search financial entities
- `POST /api/search/companies` - Search companies

### Graph
- `POST /api/graph/query` - Execute Cypher queries
- `GET /api/graph/nodes/:type/:id` - Get node by ID
- `GET /api/graph/stats` - Get graph statistics

### Workflows
- `GET /api/workflow` - List n8n workflows
- `POST /api/workflow/:id/execute` - Execute a workflow

## Development

### Scripts

**Root level:**
- `npm run dev` - Start backend in development mode
- `npm run dev:all` - Start all packages in development mode
- `npm run build` - Build all packages
- `npm run docker:up` - Start Docker services
- `npm run docker:down` - Stop Docker services
- `npm run docker:reset` - Reset all data and restart

**Package specific:**
- `npm run dev --workspace=@financial-graph/backend` - Backend dev mode
- `npm run build --workspace=@financial-graph/nodes-financial` - Build n8n nodes

### Adding New n8n Nodes

1. Create new node file in `packages/nodes-financial/nodes/YourNode/`
2. Add corresponding credential in `packages/nodes-financial/credentials/`
3. Update `package.json` to include the new node in the `n8n.nodes` array
4. Run `npm run build --workspace=@financial-graph/nodes-financial`
5. Restart n8n to load the new node

## Architecture

1. **Document Flow**:
   - Upload → MinIO storage
   - Queue for processing
   - Text extraction & classification
   - Entity extraction
   - Embedding generation
   - Graph relationship creation
   - Search indexing

2. **Data Storage**:
   - PostgreSQL: Structured data & n8n
   - Memgraph: Graph relationships
   - Meilisearch: Full-text search
   - MinIO: Document storage
   - Redis: Caching & queues

## License

MIT