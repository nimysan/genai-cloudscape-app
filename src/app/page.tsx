'use client';
import { useState, useRef } from 'react';
import LabelTreeTable, { LabelTreeTableRef } from '../components/LabelTreeTable';

const examples = [
  "I can't find the user manual for my product",
  "The warranty registration process is too complicated",
  "Customer service response time is very slow",
  "Missing installation guide in the package",
  "Need help with product setup and configuration",
  "The support website keeps redirecting to shopping page",
  "Received damaged product, need replacement",
  "Technical support team was very helpful"
];

export default function Home() {
  const [text, setText] = useState('');
  const [classification, setClassification] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showConnection, setShowConnection] = useState(false);
  const treeRef = useRef<LabelTreeTableRef>(null);

  const classifyText = async () => {
    setLoading(true);
    setShowConnection(false);
    const res = await fetch('/api/labels/classify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    const result = await res.json();
    setClassification(result);
    setLoading(false);

    // 自动展开并高亮对应的标签路径
    if (result && Array.isArray(result) && result.length > 0) {
      const paths = result.map(item => [item.level1, item.level2, item.level3, item.level4]);
      // 展开所有匹配的路径
      paths.forEach(path => {
        treeRef.current?.expandToPath(path);
      });
      setTimeout(() => {
        treeRef.current?.highlightNode(paths);
      }, 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-6 py-8 max-w-7xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">Label Classification System</h1>
          <p className="text-gray-600">Intelligent text classification with hierarchical labels</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 relative items-start">
          <div className="bg-white rounded-xl shadow-lg p-6 relative">
            <div className="flex items-center mb-4">
              <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
              <h2 className="text-xl font-semibold text-gray-800">Label Hierarchy</h2>
            </div>
            <LabelTreeTable ref={treeRef} />
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6 relative">
            <div className="flex items-center mb-6">
              <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
              <h2 className="text-xl font-semibold text-gray-800">Text Classification</h2>
            </div>
            
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Examples:</h3>
              <div className="grid grid-cols-1 gap-2 max-h-48 overflow-y-auto">
                {examples.map((example, index) => (
                  <button
                    key={index}
                    onClick={() => setText(example)}
                    className="text-left p-3 text-sm bg-gradient-to-r from-gray-50 to-gray-100 hover:from-blue-50 hover:to-blue-100 rounded-lg border border-gray-200 hover:border-blue-300 transition-all duration-200 hover:shadow-md"
                  >
                    <span className="text-xs text-gray-500 font-medium">Example {index + 1}:</span>
                    <div className="text-gray-700 mt-1">{example}</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Enter text to classify:
                </label>
                <textarea
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Type your text here or select an example above..."
                  className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-200"
                  rows={4}
                />
              </div>
              
              <button
                onClick={classifyText}
                disabled={!text.trim() || loading}
                className="w-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 disabled:from-gray-400 disabled:to-gray-500 text-white font-semibold py-4 px-8 rounded-xl transition-all duration-300 transform hover:scale-[1.02] disabled:scale-100 shadow-xl hover:shadow-2xl disabled:shadow-md relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                {loading ? (
                  <div className="flex items-center justify-center relative z-10">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-white border-t-transparent mr-3"></div>
                    <span className="text-lg">Analyzing...</span>
                  </div>
                ) : (
                  <div className="flex items-center justify-center relative z-10">
                    <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <span className="text-lg">Classify Text</span>
                  </div>
                )}
              </button>
            </div>

            {classification && (
              <div className="mt-6 p-4 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg">
                <h3 className="font-semibold text-green-800 mb-3 flex items-center">
                  <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Classification Result ({Array.isArray(classification) ? classification.length : 0} matches)
                </h3>
                
                {Array.isArray(classification) && classification.length > 0 ? (
                  <>
                    <div className="mb-4">
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Matched Labels:</h4>
                      <div className="overflow-x-auto">
                        <table className="min-w-full bg-white border border-gray-200 rounded text-sm">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-3 py-2 text-left font-medium text-gray-700 border-b">Level 1</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700 border-b">Level 2</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700 border-b">Level 3</th>
                              <th className="px-3 py-2 text-left font-medium text-gray-700 border-b">Level 4</th>
                            </tr>
                          </thead>
                          <tbody>
                            {classification.map((item, index) => (
                              <tr key={index} className="hover:bg-gray-50">
                                <td className="px-3 py-2 border-b text-blue-600 font-medium">{item.level1}</td>
                                <td className="px-3 py-2 border-b text-green-600">{item.level2}</td>
                                <td className="px-3 py-2 border-b text-orange-600">{item.level3}</td>
                                <td className="px-3 py-2 border-b text-gray-700">{item.level4}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="text-sm font-medium text-gray-700 mb-2">Raw JSON:</h4>
                      <div className="bg-white p-3 rounded border max-h-32 overflow-y-auto">
                        <pre className="text-xs text-gray-700 whitespace-pre-wrap">{JSON.stringify(classification, null, 2)}</pre>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="bg-white p-3 rounded border">
                    <p className="text-gray-600 text-sm">No matching labels found</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
