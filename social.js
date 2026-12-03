
(function () {
  if (document.getElementById("autocorp-social")) return;

  const style = document.createElement("style");
  style.textContent = `
    #autocorp-social {
      position: fixed;
      right: 14px;
      bottom: 20px;
      z-index: 99999;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    #autocorp-social a {
      display: block;
      padding: 12px 16px;
      color: white;
      text-decoration: none;
      font: bold 14px Arial, sans-serif;
      text-align: center;
      border-radius: 30px;
      box-shadow: 0 3px 10px #0003;
    }
    #autocorp-social .wa { background: #25D366; }
    #autocorp-social .fb { background: #1877F2; }
  `;

  const box = document.createElement("div");
  box.id = "autocorp-social";
  box.innerHTML = `
    <a class="wa"
       href="https://wa.me/message/IO7NYYQUZTM4E1"
       target="_blank" rel="noopener noreferrer">
       WhatsApp
    </a>
    <a class="fb"
       href="https://www.facebook.com/share/r/14yRUsyeX5S/"
       target="_blank" rel="noopener noreferrer">
       Facebook
    </a>
  `;

  document.head.appendChild(style);
  document.body.appendChild(box);
})();
