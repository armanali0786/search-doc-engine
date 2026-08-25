import { SpikeMark } from './SpikeMark.js';

export function Footer() {
  return (
    <footer className="footer-dark">
      <div className="footer-inner">
        <div className="footer-col">
          <div className="footer-brand">
            <SpikeMark size={20} color="#cc785c" />
            <span>DocEngine</span>
          </div>
          <p style={{ fontSize: '0.85rem', color: 'var(--color-on-dark-soft)', maxWidth: '280px' }}>
            High-performance, DSA-driven document search engine powered by Inverted Index, Trie prefix matching, and LRU Cache.
          </p>
        </div>

        <div className="footer-col">
          <h4>Data Structures</h4>
          <ul>
            <li><a href="#inverted-index">Inverted Index</a></li>
            <li><a href="#trie">Trie Autocomplete</a></li>
            <li><a href="#lru-cache">O(1) LRU Cache</a></li>
            <li><a href="#heap">Heap Top-K Retrieval</a></li>
            <li><a href="#segment-tree">Segment Tree Analytics</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>Architecture</h4>
          <ul>
            <li><a href="/analytics">System Telemetry</a></li>
            <li><a href="/upload">Document Ingestion</a></li>
            <li><a href="#benchmark">Benchmark Suite</a></li>
            <li><a href="#graph">Document Graph</a></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4>DocEngine</h4>
          <ul>
            <li><a href="https://github.com" target="_blank" rel="noreferrer">GitHub Repository</a></li>
            <li><a href="#docs">API Reference</a></li>
            <li><a href="#privacy">Privacy & Security</a></li>
            <li><a href="#terms">Terms of Service</a></li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} DocEngine. Built with TypeScript, React & Fastify.</span>
        <span>Anthropic Editorial Style Palette (#faf9f5 / #cc785c / #181715)</span>
      </div>
    </footer>
  );
}
