import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

const Home = () => {
  const { id } = useParams();

  const api = `http://localhost:5001/api/contect/hpanal/${id}`;
  const allFlagsApi = 'http://localhost:5001/api/contect/allflags';
  const flagResponseApi = 'http://localhost:5001/api/contect/flagresponse';

  const [data, setData] = useState([]);
  const [flags, setFlags] = useState([]);
  const [orgs, setOrgs] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(api, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const jsonData = await res.json();
      setData(jsonData);
    } catch (error) {
      // error handling
    }
  };

  const fetchFlags = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(allFlagsApi, {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const jsonData = await res.json();
      setFlags(jsonData);
    } catch (error) {
     
    }
  };

  const fetchOrgs = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch('http://localhost:5001/api/contect/listorg', {
        headers: { "Authorization": `Bearer ${token}` }
      });
      const list = await res.json();
      setOrgs(list);
    } catch (e) {
      // error handling
    }
  };

  useEffect(() => {
    fetchData();
    fetchFlags();
    fetchOrgs();
  }, [id]);

  const handleVote = async (flagId, responseValue) => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(flagResponseApi, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          flagId,
          userId: id,
          response: responseValue,
        }),
      });

      if (res.ok) {

        fetchFlags();
      } else {
        const errData = await res.json();
        alert(errData.message || 'Failed to submit response');
      }
    } catch (error) {
      
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-900 to-slate-900 p-8 font-sans text-slate-100 flex flex-col items-center justify-start gap-8">
      <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-4xl p-10 border border-white/20 relative overflow-hidden">
        <div className="absolute -top-32 -right-32 w-64 h-64 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob"></div>
        <div className="absolute -bottom-32 -left-32 w-64 h-64 bg-indigo-500 rounded-full mix-blend-multiply filter blur-3xl opacity-50 animate-blob animation-delay-2000"></div>

        <div className="relative z-10">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
            <div className="space-y-4">
              <h1 className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 tracking-tight">
                Welcome, {data?.Name || 'User'}!
              </h1>
              <div className="space-y-2 text-slate-300 bg-white/5 p-6 rounded-2xl border border-white/10">
                <p className="flex items-center gap-3">
                  <span className="font-semibold text-white">Email:</span> {data?.Email}
                </p>
                <p className="flex items-center gap-3">
                  <span className="font-semibold text-white">Role:</span>
                  <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-sm font-medium border border-indigo-500/30">
                    {data?.Roll}
                  </span>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

     
      <div className="bg-white/10 backdrop-blur-xl rounded-3xl shadow-2xl w-full max-w-4xl p-10 border border-white/20">
        <h2 className="text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-indigo-400 mb-6">
          Organisation Flags
        </h2>

        {flags.length === 0 ? (
          <div className="text-center py-10 text-slate-400 bg-white/5 rounded-2xl border border-white/10">
            No organization flags found.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {flags.map((flag) => {
              const userResponse = flag.responses?.find(
                (r) => (r.user?._id || r.user) === id
              );

              const hasLiked = userResponse?.response === true;
              const hasDisliked = userResponse?.response === false;

              const likeCount = flag.responses?.filter((r) => r.response === true).length || 0;
              const dislikeCount = flag.responses?.filter((r) => r.response === false).length || 0;

              return (
                <div
                  key={flag._id}
                  className="bg-white/5 border border-white/10 rounded-2xl p-6 flex flex-col justify-between gap-4 hover:border-purple-500/40 hover:bg-white/10 transition-all duration-300"
                >
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-white break-all">
                        {flag.Flag_Name}
                      </h3>
                      <p className="text-sm text-slate-400 mt-1">
                        Org: <span className="text-slate-300 font-medium">
                          {(() => {
                            if (flag.flag_own?.Org_Name) return flag.flag_own.Org_Name;
                            const rawId = flag.flag_own?._id || flag.flag_own;
                            const found = orgs.find(o => o._id === rawId);
                            return found ? found.Org_Name : 'Loading Org...';
                          })()}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        Created by: <span className="text-slate-400 font-medium">
                          {flag.created_by?.Name || flag.created_by || (() => {
                            if (flag.flag_own?.Org_Name) return flag.flag_own.Org_Name;
                            const rawId = flag.flag_own?._id || flag.flag_own;
                            const found = orgs.find(o => o._id === rawId);
                            return found ? found.Org_Name : 'System';
                          })()}
                        </span>
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold border ${
                        flag.flag_Status
                          ? 'bg-green-500/20 text-green-300 border-green-500/30'
                          : 'bg-slate-500/20 text-slate-400 border-slate-500/30'
                      }`}
                    >
                      {flag.flag_Status ? 'Active' : 'Inactive'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between mt-2 pt-4 border-t border-white/5">
                
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => handleVote(flag._id, true)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                          hasLiked
                            ? 'bg-green-500/20 text-green-400 border-green-500/40 shadow-[0_0_15px_rgba(34,197,94,0.2)]'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        👍 <span>{likeCount}</span>
                      </button>

                      <button
                        onClick={() => handleVote(flag._id, false)}
                        className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-sm font-semibold transition-all duration-200 ${
                          hasDisliked
                            ? 'bg-red-500/20 text-red-400 border-red-500/40 shadow-[0_0_15px_rgba(239,68,68,0.2)]'
                            : 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10 hover:text-white'
                        }`}
                      >
                        👎 <span>{dislikeCount}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Home;
