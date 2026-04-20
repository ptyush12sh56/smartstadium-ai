/**
 * SmartStadium AI – Event Updates & Chat Logic
 */

const EventUpdates = (() => {
  let runs = 95, wickets = 3, overs = '14.2', balls = 4 * 6 + 2;
  let fours = 8, sixes = 4;
  let soundOn = true;
  let activeFilter = 'all';
  let rohitRuns = 48, hardikRuns = 21;

  const feedItems = [
    { type: 'match',   dot: 'tl-dot-purple', time: '21:41', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">celebration</span> SIX! Rohit Sharma',        body: 'Rohit hits Jadeja over deep midwicket for his 4th six of the innings! The crowd erupts!' },
    { type: 'match',   dot: 'tl-dot-green',  time: '21:39', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">filter_4</span> FOUR! Hardik Pandya',       body: 'Hard-hit drive through covers. Beautiful timing from Hardik. MI needs to keep this going.' },
    { type: 'alert',   dot: 'tl-dot-red',    time: '21:38', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">warning</span> Gate D Alert',              body: 'Crowd surge detected at Gate D concourse. Attendees redirected to Gate E & F.' },
    { type: 'match',   dot: 'tl-dot-red',    time: '21:35', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">my_location</span> WICKET! T Stubbs',          body: 'Caught at long on by Conway off Pathirana. Stubbs walks back for 6. MI 89/3 in 13.4.' },
    { type: 'stadium', dot: 'tl-dot-blue',   time: '21:32', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">mic</span> DJ Announcement',           body: 'Half time music show starting in Section C & D. DJ performance for 5 minutes.' },
    { type: 'match',   dot: 'tl-dot-green',  time: '21:28', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">filter_4</span> FOUR! Rohit Sharma',       body: 'Pulled away to the square leg boundary! Rohit bringing up his 4th boundary.' },
    { type: 'stadium', dot: 'tl-dot-blue',   time: '21:25', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">campaign</span> Washroom Advisory',         body: 'West washroom block at 94% capacity. Attendees requested to use North or East blocks.' },
    { type: 'match',   dot: 'tl-dot-green',  time: '21:20', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">filter_4</span> FOUR! I Kishan',           body: 'Flicked off the pads! Ishan Kishan gets the first boundary for MI in 3 overs.' },
    { type: 'stadium', dot: 'tl-dot-orange', time: '21:15', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">fastfood</span> Food Queue Update',         body: 'South Biryani Hub at 22-minute wait. North Food Court open with 3-minute wait.' },
    { type: 'match',   dot: 'tl-dot-red',    time: '21:08', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">my_location</span> WICKET! S Yadav',          body: 'Bowled by Deepak Chahar for 12. Two in two for CSK! MI in some trouble.' },
    { type: 'match',   dot: 'tl-dot-red',    time: '21:05', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">my_location</span> WICKET! Q de Kock',        body: 'Quinton de Kock caught behind for 18 off Ravindra Jadeja. MI lose early wicket.' },
    { type: 'match',   dot: 'tl-dot-blue',   time: '20:58', title: '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">sports_cricket</span> Innings Break',            body: 'CSK finishes on 178/6 in 20 overs. MI require 179 from 120 balls to win the title.' },
  ];

  const chatResponses = {
    'rrr': '📊 **RRR Update**: Mumbai Indians need **83 runs from 34 balls** (RRR: 14.65). It\'s a steep climb but Rohit Sharma is still in. The last 6 overs will be crucial!',
    'score': '🏏 **Live Score**: MI are currently **95/3** in 14.2 overs chasing CSK\'s 178. Rohit Sharma (48*) and Hardik Pandya (21*) at the crease.',
    'wicket': '🎯 **Wickets**: MI have lost 3 wickets so far — de Kock (18), Yadav (12), and Stubbs (6). Rohit is the key batter remaining.',
    'washroom': '🚻 **Nearest Washroom**: Based on your location in Section B4, the closest open washroom is **East Block E1** (2-min walk, only 38% full). Avoid West Block — it\'s at 94%.',
    'food': '🍔 **Best Stall Right Now**: **Mumbai Chai House** (Gate G) has only a **2-minute wait**! The Fresh Juice Bar in East Stand also has short queues. Avoid South Biryani Hub (22 min wait).',
    'gate': '🚪 **Least Crowded Gate**: **Gate G (West)** has the shortest queue — under 5-minute wait. **Gate A (North)** is also clear. Please **avoid Gate D** — it\'s heavily congested.',
    'parking': '🅿️ **Parking Info**: Lots P3 (North) and P5 (West) are still open. Shuttle buses available from Gate A every 10 minutes to Churchgate station.',
    'medical': '🏥 **First Aid**: The main first aid centre is at the **Central Hub near Gate B** (Level 1). Staff are on duty. For emergency, call 1800-STADIUM or approach any security personnel.',
    'weather': '🌤️ **Current Conditions**: 28°C, partly cloudy, humidity 74%. Only 15% chance of rain. No weather disruption expected for the rest of the match.',
    'default': '🤖 I didn\'t quite catch that! Try asking me about:\n• **Match stats** (score, RRR, wickets)\n• **Navigation** (gates, washrooms, food)\n• **Stadium info** (parking, medical, weather)',
  };

  function getResponse(input) {
    const q = input.toLowerCase();
    if (q.includes('rrr') || q.includes('required')) return chatResponses.rrr;
    if (q.includes('score') || q.includes('runs') || q.includes('batting')) return chatResponses.score;
    if (q.includes('wicket')) return chatResponses.wicket;
    if (q.includes('washroom') || q.includes('toilet') || q.includes('wc')) return chatResponses.washroom;
    if (q.includes('food') || q.includes('eat') || q.includes('stall') || q.includes('queue')) return chatResponses.food;
    if (q.includes('gate') || q.includes('exit') || q.includes('crowd') || q.includes('congestion')) return chatResponses.gate;
    if (q.includes('park') || q.includes('shuttle') || q.includes('bus')) return chatResponses.parking;
    if (q.includes('medical') || q.includes('first aid') || q.includes('doctor') || q.includes('emergency')) return chatResponses.medical;
    if (q.includes('weather') || q.includes('rain') || q.includes('temperat')) return chatResponses.weather;
    return chatResponses.default;
  }

  function appendMessage(text, type) {
    const container = document.getElementById('chatMessages');
    if (!container) return;
    const msg = document.createElement('div');
    msg.className = `chat-msg ${type}`;
    // Convert **bold** markdown
    msg.innerHTML = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br/>');
    container.appendChild(msg);
    container.scrollTop = container.scrollHeight;
    return msg;
  }

  function renderTimeline() {
    const container = document.getElementById('timeline');
    if (!container) return;
    const filtered = activeFilter === 'all' ? feedItems : feedItems.filter(i => i.type === activeFilter);
    const countEl = document.getElementById('feedCount');
    if (countEl) countEl.textContent = `${filtered.length} events`;

    container.innerHTML = filtered.map(item => `
      <div class="tl-item">
        <div class="tl-dot ${item.dot}"></div>
        <div class="tl-time">${item.time}</div>
        <div class="tl-card">
          <div class="tl-card-title">${item.title}</div>
          <div class="tl-card-body">${item.body}</div>
        </div>
      </div>`).join('');
  }

  function simulateLiveBall() {
    // Random ball outcome
    const outcomes = [0, 0, 1, 1, 2, 4, 6, 'W'];
    const outcome = SS.pick(outcomes);

    let eventTitle = '', eventBody = '', dotClass = 'tl-dot-blue';
    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });

    if (outcome === 'W') {
      wickets++;
      dotClass = 'tl-dot-red';
      eventTitle = '<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">my_location</span> WICKET!';
      eventBody = `Another CSK breakthrough! MI now ${runs}/${wickets}`;
    } else if (outcome === 4) {
      runs += 4; fours++;
      dotClass = 'tl-dot-green';
      const batter = SS.pick(['Rohit Sharma', 'Hardik Pandya']);
      rohitRuns += (batter.includes('Rohit') ? 4 : 0);
      hardikRuns += (batter.includes('Hardik') ? 4 : 0);
      eventTitle = `<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">filter_4</span> FOUR! ${batter}`;
      eventBody = `Brilliant stroke through the covers! MI ${runs}/${wickets}`;
    } else if (outcome === 6) {
      runs += 6; sixes++;
      dotClass = 'tl-dot-purple';
      const batter = SS.pick(['Rohit Sharma', 'Hardik Pandya']);
      rohitRuns += (batter.includes('Rohit') ? 6 : 0);
      hardikRuns += (batter.includes('Hardik') ? 6 : 0);
      eventTitle = `<span class="material-symbols-outlined" style="font-size:16px;vertical-align:text-bottom;">celebration</span> SIX! ${batter}`;
      eventBody = `Absolutely massive! That's gone into the stands! MI ${runs}/${wickets}`;
    } else {
      runs += outcome;
      dotClass = 'tl-dot-gray';
      eventTitle = `${outcome} run${outcome !== 1 ? 's' : ''}`;
      eventBody = `Dots and singles. MI need to up the run rate. ${runs}/${wickets}`;
    }

    balls++;
    const fullOvers = Math.floor(balls / 6);
    const ballInOver = balls % 6;
    overs = `${fullOvers}.${ballInOver}`;

    // Update scoreboard
    const el = id => document.getElementById(id);
    if (el('miScore')) el('miScore').textContent = `${runs}/${wickets}`;
    if (el('miOvers')) el('miOvers').textContent = `${overs} overs`;
    if (el('statRuns')) el('statRuns').textContent = runs;
    if (el('statFours')) el('statFours').textContent = fours;
    if (el('statSixes')) el('statSixes').textContent = sixes;
    if (el('rohitRuns')) el('rohitRuns').textContent = rohitRuns;
    if (el('hardikRuns')) el('hardikRuns').textContent = hardikRuns;

    // RRR
    const runsNeeded = 179 - runs;
    const ballsLeft  = 120 - balls;
    const rrrCalc    = ballsLeft > 0 ? ((runsNeeded / ballsLeft) * 6).toFixed(2) : '—';
    const crrCalc    = ((runs / balls) * 6).toFixed(2);
    if (el('rrr')) el('rrr').textContent = rrrCalc;
    if (el('crr')) el('crr').textContent = crrCalc;
    if (el('need')) el('need').textContent = `${runsNeeded} off ${ballsLeft}`;

    // Add to feed
    if (outcome === 4 || outcome === 6 || outcome === 'W') {
      feedItems.unshift({ type: 'match', dot: dotClass, time: timeStr, title: eventTitle, body: eventBody });
      renderTimeline();
    }
  }

  return {
    init() {
      renderTimeline();
      // Live ball simulation every 8 seconds
      setInterval(simulateLiveBall, 8000);
    },

    filterFeed(type, btn) {
      activeFilter = type;
      document.querySelectorAll('#feedFilters .filter-tag').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderTimeline();
    },

    sendChat() {
      const input = document.getElementById('chatInput');
      if (!input) return;
      const text = input.value.trim();
      if (!text) return;

      appendMessage(text, 'user');
      input.value = '';

      // Typing indicator
      const typing = appendMessage('Thinking…', 'bot');
      typing.style.opacity = '0.6';
      typing.style.fontStyle = 'italic';

      setTimeout(() => {
        typing.remove();
        appendMessage(getResponse(text), 'bot');
      }, 900 + Math.random() * 600);
    },

    quickAsk(question) {
      const input = document.getElementById('chatInput');
      if (input) { input.value = question; this.sendChat(); }
    },

    toggleSound() {
      soundOn = !soundOn;
      const btn = document.getElementById('soundBtn');
      if (btn) btn.textContent = soundOn ? '🔔' : '🔕';
      SS.toast(soundOn ? 'Sound alerts enabled' : 'Sound alerts muted', 'info');
    }
  };
})();

document.addEventListener('DOMContentLoaded', () => EventUpdates.init());
