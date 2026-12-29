function Introduction({ zh }: { zh: boolean }) {
  if (zh) return (
    <>
      <p>
        我是<strong>电子科技大学英才实验学院</strong>计算机科学与技术专业的本科生，目前在初创公司<strong>华西数医</strong>实习，同时在<strong>北京大学</strong>参与智能体与具身智能相关的工作。我对智能的本质、智能在不同垂直领域的应用，以及智能的产业化落地都很感兴趣。
      </p>
      <p>
        目前，我正在关注和探索模型 <strong>Pre-training</strong>、<strong>Continued Pre-training</strong> 和 <strong>Post-training</strong> 相关的 Know-how和细节，也在探索 <strong>Agentic for Visual Coding</strong>、<strong>Robot Use</strong>、<strong>Game Building</strong> 等有趣的垂类 Topic。希望逐渐收敛到本质和长期做的研究主线上。我希望在未来相当长的一段时间里，扎实地学习算子、模型训练、模型架构与 Agent 的底层实现和源码，同时深入学习随机数学、计算机原理等基础知识。这些探索和学习本身也让我感到非常有趣。
      </p>
      <p>
        我是开源社区 <strong>UESTC AI 社</strong>的第三任社长。我与社区成员一起组织开源比赛、编写面向 Junior 的入门指南，希望为更多 Junior 提供一个探索 AI 的入口，打通学生与学术界、产业界之间的边界，并聚集更多志同道合的朋友。
      </p>
      <p>
        我相信，<strong>Technical Taste</strong>、审美、做事情的能力、产品思维以及组织 Team 的能力，共享着某种高维表征。我也相信在这场席卷而来的AI浪潮中，总有值得长期做的事情。这是最好的时代，也是最坏的时代，无论怎样，<strong>君子求诸己</strong>，要不断提升对技术前沿和产业的感知，以及真正动手做事情的能力，成为一个好的<strong>researcher</strong> 或<strong>builder</strong>，或<strong>both</strong>，最终找到那些只有自己才能做的、振奋人心的事情。
      </p>
    </>
  );

  return (
    <>
      <p>
        I’m an undergraduate studying Computer Science and Technology at <strong>Yingcai Honors College</strong>, University of Electronic Science and Technology of China (UESTC).
        I’m currently interning at a startup called <strong>Huaxi Shuyi</strong> and working on AI agents and embodied intelligence at <strong>Peking University</strong>.
        I’m interested in what intelligence is, how it can be applied in different fields, and what it takes to put AI to work in industry.
      </p>
      <p>
        Lately, I’ve been digging into the practical details of <strong>pre-training</strong>, <strong>continued pre-training</strong>, and <strong>post-training</strong>.
        I’m also exploring how to build agents for <strong>visual coding</strong>, <strong>robot use</strong>, and <strong>game building</strong>.
        I hope these explorations lead me to a fundamental question I want to spend years studying.
        Over the next several years, I want to read the source code behind kernels, model training, model architectures, and agents to understand how they work from the ground up.
        I also want to go deeper into stochastic mathematics and computer organization.
        I enjoy the process of learning and exploring for its own sake.
      </p>
      <p>
        I’m the third president of the <strong>UESTC AI Club</strong>, an open-source community.
        My fellow members and I organize open-source competitions and write guides for students just getting started in AI.
        We want to give more students a way into the field, help them work directly with people in academia and industry, and bring together friends who share the same curiosity.
      </p>
      <p>
        I believe that <strong>technical taste</strong>, aesthetic judgment, the ability to get things done, product sense, and the ability to bring a team together all share some underlying high-dimensional representation.
        I also believe that, amid the current wave of AI, there are things worth working on for a long time.
        It’s the best of times and the worst of times. Either way, I try to <strong>look to myself first</strong>.
        I want to develop a better feel for where technology and industry are headed and get better at building things with my own hands.
        I hope to become a good <strong>researcher</strong>, a good <strong>builder</strong>, or <strong>both</strong>.
        Ultimately, I want to find work that excites me and that only I can do.
      </p>
    </>
  );
}

export default function About({ zh }: { zh: boolean }) {
  return (
    <section className="chapter" id="about" aria-labelledby="about-label">
      <h2 id="about-label">{zh ? "自我介绍" : "About Me"}</h2>
      <div className="about-copy">
        <Introduction zh={zh} />
        <Interests zh={zh} />
      </div>
    </section>
  );
}

function Interests({ zh }: { zh: boolean }) {
  return zh ? (
    <p>
      <em>科研之余，</em>我喜欢玩<strong>《我的世界》</strong><strong>《泰拉瑞亚》</strong>和<strong>《星露谷物语》</strong>这类沙盒游戏，也喜欢收集 <strong>SHF 可动人偶</strong>、<strong>合体机器人</strong>和<strong>变身器</strong>之类的周边。
      我喜欢 J-pop、K-pop 和华语流行音乐，常听 <strong>Yorushika</strong>、<strong>星野源</strong>、<strong>imase</strong>、<strong>YOASOBI</strong>、<strong>米津玄师</strong>、<strong>MyGO!!!!!</strong>、<strong>Stray Kids</strong> 和<strong>周杰伦</strong>的歌，有机会也会去看 <strong>live</strong>。
      我爱看<strong>《奥特曼》</strong>和<strong>《假面骑士》</strong>这样的特摄作品，对<strong>日漫</strong>、<strong>美漫</strong>和<strong>美剧</strong>也很感兴趣。
      我很喜欢<strong>新海诚</strong>的动画电影，比如<strong>《你的名字。》</strong>。
      其他喜欢的电影和剧集还有<strong>《复仇者联盟》</strong><strong>《银河护卫队》</strong><strong>《黑袍纠察队》</strong><strong>《Invincible》</strong>和<strong>《Rick and Morty》</strong>。
      平时还喜欢喝<strong>咖啡</strong>、<strong>调酒</strong>和打<strong>台球</strong>。
    </p>
  ) : (
    <p>
      <em>When I’m not doing research,</em> I enjoy playing sandbox games like <strong>Minecraft</strong>, <strong>Terraria</strong>, and <strong>Stardew Valley</strong>.
      I also collect <strong>S.H.Figuarts action figures</strong>, <strong>combining robots</strong>, and <strong>tokusatsu transformation devices</strong>.
      I’m into J-pop, K-pop, and Mandopop. I listen to a lot of <strong>Yorushika</strong>, <strong>Gen Hoshino</strong>, <strong>imase</strong>, <strong>YOASOBI</strong>, <strong>Kenshi Yonezu</strong>, <strong>MyGO!!!!!</strong>, <strong>Stray Kids</strong>, and <strong>Jay Chou</strong>.
      I love catching <strong>live shows</strong> whenever I can.
      I’m a fan of tokusatsu series like <strong>Ultraman</strong> and <strong>Kamen Rider</strong>, as well as <strong>anime</strong>, <strong>American comics</strong>, and <strong>US TV shows</strong>.
      I especially like <strong>Makoto Shinkai</strong>’s films, including <strong>Your Name</strong>.
      Some of my other favorite movies and shows are <strong>The Avengers</strong>, <strong>Guardians of the Galaxy</strong>, <strong>The Boys</strong>, <strong>Invincible</strong>, and <strong>Rick and Morty</strong>.
      I also enjoy drinking <strong>coffee</strong>, mixing <strong>cocktails</strong>, and playing <strong>pool</strong>.
    </p>
  );
}
