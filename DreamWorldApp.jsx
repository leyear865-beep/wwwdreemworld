import React, { useState, useEffect } from 'react';

export default function DreamWorldApp() {
  const [staff, setStaff] = useState({ username: '', password: '', loggedIn: false, name: '' });
  const [sites, setSites] = useState({});
  const [code, setCode] = useState('');
  const [amount, setAmount] = useState('');
  const [message, setMessage] = useState('');
  const [viewSite, setViewSite] = useState('');
  const [searchCode, setSearchCode] = useState('');
  const [searchResult, setSearchResult] = useState(null);

  const siteNames = [
    'bbnet','bbdis','bxnet','bxdis','brnet','brdis','bvnet','bvdis',
    'mnet','mdis','knet','anet','adis','dsnet','dsdis','vbnet'
  ];

  useEffect(() => {
    const saved = localStorage.getItem('dreamWorldBilling');
    if (saved) {
      setSites(JSON.parse(saved));
    } else {
      const initialSites = {};
      siteNames.forEach(site => {
        initialSites[site] = Array.from({ length: 100 }, (_, i) => ({
          code: `${site}${String(i + 1).padStart(2, '0')}`,
          name: '',
          phone: '',
          bill: 0,
          due: 0,
          lastYear: 0,
          months: {
            Jan:0, Feb:0, Mar:0, Apr:0, May:0, Jun:0, Jul:0, Aug:0, Sep:0, Oct:0, Nov:0, Dec:0
          },
          deposits: [],
          active: true
        }));
      });
      setSites(initialSites);
    }
  }, []);

  useEffect(() => {
    if (Object.keys(sites).length > 0) {
      localStorage.setItem('dreamWorldBilling', JSON.stringify(sites));
    }
  }, [sites]);

  const handleLogin = () => {
    if (staff.username === 'staff1' && staff.password === 'pass1') {
      setStaff({ ...staff, loggedIn: true, name: 'Staff 1' });
    } else if (staff.username === 'staff2' && staff.password === 'pass2') {
      setStaff({ ...staff, loggedIn: true, name: 'Staff 2' });
    } else {
      setMessage('❌ ভুল ইউজারনেম বা পাসওয়ার্ড');
    }
  };

  const handleDeposit = () => {
    if (!code || !amount) return setMessage('⚠️ কোড ও টাকার পরিমাণ দিন');

    const siteKey = siteNames.find(site => code.startsWith(site));
    if (!siteKey) return setMessage('❌ এই কোডটি কোনো সাইটে নেই');

    const userIndex = sites[siteKey].findIndex(u => u.code.toLowerCase() === code.toLowerCase());
    if (userIndex === -1) return setMessage('❌ এই কোডটি পাওয়া যায়নি');

    const user = sites[siteKey][userIndex];
    if (!user.active) return setMessage(`⚠️ ${user.code} (${user.name}) বর্তমানে বন্ধ আছে`);

    const newAmount = Number(amount);
    const updatedUser = {
      ...user,
      bill: user.bill + newAmount,
      deposits: [...user.deposits, { staff: staff.name, amount: newAmount, date: new Date().toLocaleString() }]
    };

    const updatedSites = { ...sites };
    updatedSites[siteKey][userIndex] = updatedUser;

    setSites(updatedSites);
    setCode('');
    setAmount('');
    setMessage(`✅ ${updatedUser.code} (${updatedUser.name || 'নাম নেই'}) - ${newAmount} টাকা জমা হয়েছে (${staff.name})`);
  };

  const toggleStatus = (site, index) => {
    const updatedSites = { ...sites };
    updatedSites[site][index].active = !updatedSites[site][index].active;
    setSites(updatedSites);
  };

  const handleSearch = () => {
    if (!searchCode) return;
    const siteKey = siteNames.find(site => searchCode.startsWith(site));
    if (!siteKey) return setSearchResult(null);
    const user = sites[siteKey].find(u => u.code.toLowerCase() === searchCode.toLowerCase());
    setSearchResult(user || null);
  };

  return (
    <div className="p-4 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4 text-center">Dream World Billing App</h1>

      {!staff.loggedIn ? (
        <div className="border p-3 rounded">
          <h2 className="font-semibold mb-2">স্টাফ লগইন</h2>
          <input placeholder="Username" className="border p-1 mr-2" value={staff.username} onChange={e => setStaff({ ...staff, username: e.target.value })} />
          <input placeholder="Password" type="password" className="border p-1 mr-2" value={staff.password} onChange={e => setStaff({ ...staff, password: e.target.value })} />
          <button className="bg-blue-600 text-white px-3 py-1 rounded" onClick={handleLogin}>লগইন</button>
        </div>
      ) : (
        <>
          <div className="border p-3 rounded mb-4">
            <h2 className="font-semibold mb-2">টাকা জমা ফর্ম</h2>
            <input placeholder="Code No (যেমন bbnet06)" className="border p-1 mr-2" value={code} onChange={e => setCode(e.target.value)} />
            <input placeholder="Amount" type="number" className="border p-1 mr-2 w-24" value={amount} onChange={e => setAmount(e.target.value)} />
            <button className="bg-green-600 text-white px-3 py-1 rounded" onClick={handleDeposit}>জমা দিন</button>
          </div>

          {message && <div className="mt-3 p-2 border rounded bg-gray-100">{message}</div>}

          <div className="mt-5">
            <h2 className="font-semibold mb-2">🔍 সার্চ ইউজার</h2>
            <input placeholder="পুরো কোড লিখুন (যেমন bbnet06)" className="border p-1 mr-2" value={searchCode} onChange={e => setSearchCode(e.target.value)} />
            <button className="bg-yellow-600 text-white px-3 py-1 rounded" onClick={handleSearch}>Search</button>

            {searchResult && (
              <div className="mt-2 border p-2 rounded bg-gray-50">
                <p><strong>Code:</strong> {searchResult.code}</p>
                <p><strong>Name:</strong> {searchResult.name || 'নাম নেই'}</p>
                <p><strong>Bill:</strong> {searchResult.bill}</p>
                <p><strong>Status:</strong> {searchResult.active ? 'Active' : 'OFFLINE'}</p>
                <p><strong>Last Year:</strong> {searchResult.lastYear}</p>
                <h4 className="mt-2 font-semibold">Months:</h4>
                <ul className="grid grid-cols-4 gap-1 text-sm">
                  {Object.entries(searchResult.months).map(([month, val]) => (
                    <li key={month}>{month}: {val}</li>
                  ))}
                </ul>
                <h4 className="mt-2 font-semibold">Deposits:</h4>
                <ul className="text-sm">
                  {searchResult.deposits.map((d, i) => (
                    <li key={i}>{d.date} - {d.staff} - {d.amount}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          <div className="mt-5">
            <h2 className="font-semibold mb-2">🔍 ইউজার তালিকা (ON/OFF)</h2>
            <select className="border p-1 mb-2" value={viewSite} onChange={e => setViewSite(e.target.value)}>
              <option value="">-- সাইট নির্বাচন করুন --</option>
              {siteNames.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            {viewSite && (
              <table className="w-full border text-sm">
                <thead>
                  <tr className="bg-gray-200">
                    <th className="border p-1">Code</th>
                    <th className="border p-1">Name</th>
                    <th className="border p-1">Bill</th>
                    <th className="border p-1">Status</th>
                    <th className="border p-1">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sites[viewSite]?.map((u, i) => (
                    <tr key={i} className={u.active ? '' : 'bg-red-100'}>
                      <td className="border p-1">{u.code}</td>
                      <td className="border p-1">{u.name || 'নাম নেই'}</td>
                      <td className="border p-1">{u.bill}</td>
                      <td className="border p-1">{u.active ? 'Active' : 'OFFLINE'}</td>
                      <td className="border p-1">
                        <button className="bg-gray-600 text-white px-2 py-1 rounded text-xs" onClick={() => {
                          const updatedSites = {...sites};
                          updatedSites[viewSite][i].active = !updatedSites[viewSite][i].active;
                          setSites(updatedSites);
                        }}>{u.active ? 'OFF' : 'ON'}</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </>
      )}

      <div className="mt-5 text-sm text-gray-500">Staff: {staff.loggedIn ? staff.name : 'Not logged in'}</div>
    </div>
  );
}