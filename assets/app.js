(function() {
  let exams = [];
  let wrong = JSON.parse(localStorage.getItem('gesp_wrong') || '{}');

  window.GESP = {
    exam: function(data) {
      window.examData = data;
    },
    index: function(list) {
      exams = list;
      render();
    },
    fail: function(msg) {
      document.getElementById('app').innerHTML = '<div class="error">' + msg + '</div>';
    }
  };

  function render() {
    const hash = location.hash.slice(1) || '/';
    const app = document.getElementById('app');

    document.querySelectorAll('[data-nav]').forEach(el => {
      el.classList.toggle('active', hash.startsWith('/' + el.dataset.nav) || (hash === '/' && el.dataset.nav === 'home'));
    });

    if (hash === '/') {
      renderHome();
    } else if (hash === '/wrong') {
      renderWrong();
    } else if (hash.startsWith('/exam/')) {
      const id = hash.slice(6);
      loadExam(id);
    }
  }

  function renderHome() {
    const groups = {};
    exams.forEach(e => {
      const key = `${e.year}-${String(e.month).padStart(2, '0')}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(e);
    });

    let html = '<div class="exam-list">';
    Object.keys(groups).sort().reverse().forEach(key => {
      const [year, month] = key.split('-');
      html += `<section class="exam-group"><h2>${year}年${month}月</h2><div class="exam-cards">`;
      groups[key].forEach(e => {
        html += `<a href="#/exam/${e.id}" class="exam-card">
          <div class="exam-title">${e.lang} ${e.level}级</div>
          <div class="exam-meta">${e.mc}道选择 / ${e.tf}道判断 / ${e.prog}道编程</div>
        </a>`;
      });
      html += '</div></section>';
    });
    html += '</div>';
    document.getElementById('app').innerHTML = html;
  }

  function renderWrong() {
    const items = Object.entries(wrong);
    if (items.length === 0) {
      document.getElementById('app').innerHTML = '<div class="empty">还没有错题</div>';
      return;
    }
    let html = '<div class="wrong-list">';
    items.forEach(([key, data]) => {
      const [examId, type, n] = key.split(':');
      html += `<div class="wrong-item">
        <a href="#/exam/${examId}?q=${type}${n}">${examId} ${type === 'mc' ? '选择' : '判断'}题 ${n}</a>
        <button onclick="GESP.removeWrong('${key}')">移除</button>
      </div>`;
    });
    html += '</div>';
    document.getElementById('app').innerHTML = html;
  }

  function loadExam(id) {
    const script = document.createElement('script');
    script.src = `./data/${id}.js`;
    script.onload = () => renderExam(window.examData);
    script.onerror = () => {
      document.getElementById('app').innerHTML = '<div class="error">加载试卷失败</div>';
    };
    document.head.appendChild(script);
  }

  function renderExam(exam) {
    let html = `<div class="exam-view"><h1>${exam.year}年${exam.month}月 ${exam.lang} ${exam.level}级</h1>`;

    html += '<section><h2>一、选择题</h2>';
    exam.mc.forEach(q => {
      html += `<div class="question"><div class="q-stem"><strong>${q.n}、</strong>${renderBlocks(q.stem)}</div>`;
      html += '<div class="q-options">';
      ['A', 'B', 'C', 'D'].forEach((letter, i) => {
        html += `<div class="option"><strong>${letter}.</strong> ${renderBlocks(q.options[i] || [])}</div>`;
      });
      html += '</div>';
      html += `<details class="answer"><summary>答案</summary><strong>${q.answer}</strong></details></div>`;
    });
    html += '</section>';

    html += '<section><h2>二、判断题</h2>';
    exam.tf.forEach(q => {
      html += `<div class="question"><div class="q-stem"><strong>${q.n}、</strong>${renderBlocks(q.stem)}</div>`;
      html += `<details class="answer"><summary>答案</summary><strong>${q.answer ? '正确' : '错误'}</strong></details></div>`;
    });
    html += '</section>';

    html += '<section><h2>三、编程题</h2>';
    exam.prog.forEach(p => {
      html += `<div class="question"><h3>${p.n}. ${p.title}</h3>${renderBlocks(p.blocks)}</div>`;
    });
    html += '</section></div>';

    document.getElementById('app').innerHTML = html;
  }

  function renderBlocks(blocks) {
    return blocks.map(b => {
      if (b[0] === 'p') {
        return '<p>' + b[1].map(x => typeof x === 'string' ? x : `<img src="./assets/img/${x.i}" width="${x.w}" height="${x.h}">`).join('') + '</p>';
      } else if (b[0] === 'img') {
        return `<p><img src="./assets/img/${b[1]}" width="${b[2]}" height="${b[3]}"></p>`;
      } else if (b[0] === 'pre') {
        return `<pre>${b[1]}</pre>`;
      } else if (b[0] === 'h') {
        return `<h4>${b[1]}</h4>`;
      }
      return '';
    }).join('');
  }

  window.GESP.removeWrong = function(key) {
    delete wrong[key];
    localStorage.setItem('gesp_wrong', JSON.stringify(wrong));
    renderWrong();
  };

  window.addEventListener('hashchange', render);
  window.addEventListener('load', render);
})();
