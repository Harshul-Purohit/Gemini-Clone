import { useEffect, useState } from 'react';
import './App.css';
import { url } from './url';
import Answer from './components/answers.jsx';

function App() {
  const [question, setQuestion] = useState('');
  const [result, setResult] = useState([]);
  const [selectedHistory, setSelectedHistory] = useState('');
  const [history, setHistory] = useState(
    JSON.parse(localStorage.getItem('history')) || []
  );

  const clearHistory = () => {
    localStorage.clear();
    setHistory([]);
  };

  const setAsk = async () => {
    if (!question && !selectedHistory) {
      return;
    }

    // Save question to history
    if (question) {
      let history = JSON.parse(localStorage.getItem('history')) || [];
      history = [question, ...history];
      localStorage.setItem('history', JSON.stringify(history));
      setHistory(history);
    }

    const payloadData = question ? question : selectedHistory;
    const payLoad = {
      contents: [
        {
          parts: [
            {
              text: payloadData,
            },
          ],
        },
      ],
    };

    try {
let response = await fetch(url, {
  method: "POST",
  headers: { "Content-Type": "application/json" },   // ✅ required
  body: JSON.stringify(payLoad)
});

if (!response.ok) {
  console.error("API error:", response.status, response.statusText);
  return;
}

response = await response.json();


      // Defensive check in case API response changes
      if (
        response?.candidates &&
        response.candidates[0]?.content?.parts[0]?.text
      ) {
        let dataString = response.candidates[0].content.parts[0].text;
        dataString = dataString.split('* ').map((item) => item.trim());

        setResult((prev) => [
          ...prev,
          { type: 'q', text: question || selectedHistory },
          { type: 'a', text: dataString },
        ]);
      } else {
        console.error('Unexpected API response:', response);
      }
    } catch (err) {
      console.error('Fetch error:', err);
    }
  };

  useEffect(() => {
    if (selectedHistory) {
      setAsk();
    }
  }, [selectedHistory]);

  return (
    <div className="grid grid-cols-5 h-screen bg-gradient-to-br from-zinc-800 to-zinc-950 text-zinc-400">
      {/* Sidebar */}
      <div className="col-span-1 bg-zinc-900 p-6 shadow-md">
        <div>
          <div className="flex justify-center text-4xl font-bold">History</div>
          <div className="flex text-white pt-5 pb-5 justify-center hover:text-red-500 cursor-pointer">
            <button onClick={clearHistory} id="delete">
              {/* Trash Icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                height="20px"
                viewBox="0 -960 960 960"
                width="20px"
                fill="#e3e3e3"
              >
                <path d="M312-144q-29.7 0-50.85-21.15Q240-186.3 240-216v-480h-48v-72h192v-48h192v48h192v72h-48v479.57Q720-186 698.85-165T648-144H312Zm336-552H312v480h336v-480ZM384-288h72v-336h-72v336Zm120 0h72v-336h-72v336ZM312-696v480-480Z" />
              </svg>
            </button>
            <label htmlFor="delete">
              <h3>Delete History</h3>
            </label>
          </div>
          <ul className="text-left overflow-auto">
            {history &&
              history.map((item, i) => (
                <li
                  key={i}
                  onClick={() => setSelectedHistory(item)}
                  className="p-1 truncate text-zinc-400 cursor-pointer hover:bg-zinc-700 hover:text-zinc-200"
                >
                  {item}
                </li>
              ))}
          </ul>
        </div>
      </div>

      {/* Main Content */}
      <div className="col-span-4 flex flex-col justify-center items-center gap-10 px-6">
        <div
          className="h-20 w-340 flex justify-center items-center text-6xl font-bold 
                bg-gradient-to-r from-red-500 via-yellow-400 via-green-400 via-blue-500 to-purple-600 
                bg-clip-text text-transparent"
        >
          Hello, User
        </div>

        {/* Chat Container */}
        <div className="container h-140 w-340 overflow-y-auto pr-2">
          <ul>
            {result.map((item, index) => (
              <div
                key={index}
                className={item.type === 'q' ? 'flex justify-end' : ''}
              >
                {item.type === 'q' ? (
                  <li
                    className="text-right p-1 bg-zinc-700 border border-zinc-500 rounded-tl-3xl rounded-bl-3xl rounded-br-3xl w-fit text-white"
                  >
                    <Answer
                      ans={item.text}
                      index={index}
                      totalResult={1}
                      type={item.type}
                    />
                  </li>
                ) : (
                  item.text.map((ansItem, ansIndex) => (
                    <li key={ansIndex} className="text-left p-1">
                      <Answer
                        ans={ansItem}
                        index={ansIndex}
                        totalResult={item.text.length}
                        type={item.type}
                      />
                    </li>
                  ))
                )}
              </div>
            ))}
          </ul>
        </div>

        {/* Ask Bar */}
        <div className="bg-zinc-800 w-full max-w-2xl px-4 py-3 text-white rounded-3xl border border-zinc-600 shadow-lg flex items-center">
          <input
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            type="text"
            className="w-full bg-transparent h-full p-3 outline-none placeholder-zinc-400 text-lg"
            placeholder="Ask me anything..."
          />
          <button
            className="bg-zinc-600 hover:bg-zinc-700 transition px-6 py-2 rounded-2xl ml-2 font-semibold"
            onClick={setAsk}
          >
            Ask
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;
