import portrait from './assets/chris-profile.jpg';
import directRecDesktop from './assets/directrec-desktop.webp';
import directRecTablet from './assets/directrec-tablet.webp';
import threatVisionAlert from './assets/threatvision-bookstore-alert.webp';

export const profile = {
  name: 'Christopher Saia',
  email: 'christopherfsaia@gmail.com',
  headline: [
    { text: 'Engineer and Creative talent. Currently building at ' },
    { text: 'Rocket Money', href: '#rocket-money' },
    { text: ' and ' },
    { text: 'DirectRec', href: '#directrec' },
    { text: '.' },
  ],
  intro: [
    { text: 'For Hire! If you need someone cool, ' },
    { text: 'hmu', href: '#contact' },
    { text: ". I'm happy to chat and connect." },
  ],
  links: [
    ['LinkedIn', 'https://www.linkedin.com/in/christopher-saia'],
    ['GitHub', 'https://github.com/chrissaia'],
    ['DirectRec', 'https://directrec.chrissaia.com/'],
  ],
  portrait,
  about: [
    'I study computer science and data science at Loyola University Maryland, with a minor in mathematics. In spring 2026, I studied computational intelligence and linear algebra at Vrije Universiteit Amsterdam.',
    'At Rocket Money, I built a forecasting pipeline for seasonal utility bills and tested how it performed against the existing repeat-last-bill baseline. My other work spans recommendation systems, model interpretation and applied analytics.',
  ],
  contact: ['Have a project in mind, or just want to connect?', 'Send me an email.'],
};

export const projects = [
  {
    id: 'rocket-money',
    title: 'Rocket Money',
    period: 'Data Engineer Intern · May–Aug 2026',
    link: ['rocketmoney.com', 'https://www.rocketmoney.com/'],
    markImage: 'https://framerusercontent.com/images/mualMUJa0moL3JYXng8nkSY5paA.png',
    stats: [
      ['10M+', 'Rocket Money members impacted'],
      ['17%', 'closer to 100% prediction accuracy'],
      ['22.5M+', 'transaction rows used in evaluation'],
      ['+9.6', 'percentage-point gain in interval coverage'],
    ],
    description: 'I built and deployed a 16-feature XGBoost model which predicts Seasonal Utility bills at Rocket Money, a platform serving more than 10 million members. The model uses monthly and annual patterns to forecast the full utility bill due, even when a customer pays in installments. At launch, the team reported that estimates were 17% closer to 100% prediction accuracy on average. In model evaluation across more than 22.5 million transaction rows, I reduced mean absolute error by 18.3% against the previous-bill baseline and raised prediction interval coverage from 69.1% to 78.7%.',
    gallery: {
      layout: 'fan',
      screens: [
        { title: 'Recurring', image: 'https://framerusercontent.com/images/LTyIHmAdWuf6FpEXjcjNhnPE.png?scale-down-to=1024', alt: 'Rocket Money app showing recurring subscriptions and utility bills', framed: true },
        { title: 'Dashboard', image: 'https://framerusercontent.com/images/PzTVB2EDf1osHkFtofyodEDJyQk.png?scale-down-to=1024', alt: 'Rocket Money dashboard showing a spending trend and account balances', framed: true },
        { title: 'Spending', image: 'https://framerusercontent.com/images/u4krNbbh94LxBuv7kboE4IQmR8.png?scale-down-to=1024', alt: 'Rocket Money app showing a monthly spending breakdown', framed: true },
      ],
    },
    tools: ['XGBoost', 'Feature Engineering', 'Forecast Evaluation', 'Interval Calibration', 'AWS'],
  },
  {
    id: 'threatvision',
    title: 'ThreatVision',
    period: 'Deep Learning Intern, Amizen Labs · May–Aug 2025',
    link: ['threatvision.ai', 'https://www.threatvision.ai/'],
    markImage: 'https://static.wixstatic.com/media/9bba33_02e6ee1900964c31bd30763219d427dc~mv2.png/v1/crop/x_177,y_76,w_942,h_1027/fill/w_64,h_69,al_c,q_85/threatvision.png',
    stats: [
      ['27', 'frames per second on Jetson Nano'],
      ['5.4×', 'prototype inference speedup'],
      ['8K', 'images in the dataset'],
      ['0.988', 'mAP@50 in model evaluation'],
    ],
    description: 'At Amizen Labs, I built my own small weapon detection system using YOLOv5 and deployed inference to an NVIDIA Jetson Nano. I used TensorRT to raise throughput from 5 to 27 frames per second while retaining model accuracy. I also evaluated pruning and quantization to understand the tradeoffs among model size, inference latency, and accuracy. The screenshot shows a ThreatVision alert overlay on the real Parkland shooting footage.',
    gallery: {
      layout: 'still',
      screens: [
        { title: 'ThreatVision bookstore alert', image: threatVisionAlert, alt: 'ThreatVision handgun alert displayed over a bookstore entrance camera view' },
      ],
    },
    tools: ['TensorRT', 'Jetson Nano', 'Deepstream SDK', 'PyTorch', 'Ultralytics', 'YOLOv5', 'OpenCV', 'Roboflow'],
  },
  {
    id: 'directrec',
    title: 'DirectRec',
    period: 'May 2026 — Present',
    link: ['directrec.chrissaia.com', 'https://directrec.chrissaia.com/'],
    mark: 'bars',
    stats: [
      ['6,408', 'films in the catalog'],
      ['320.4K', 'stored cosine-similarity links'],
      ['26', 'LightGBM ranking features'],
      ['5', 'OpenAI query-intent fields'],
    ],
    description: 'Pick movies you already like, and DirectRec retrieves similar titles with cosine similarity and blends those scores with a 26-feature LightGBM LambdaRank model. I tuned the ranker with Optuna and evaluated it using NDCG. Describe what you’re in the mood for, and GPT‑4.1 mini extracts people, genres, moods, and keywords along with a rewritten query. DirectRec uses that intent to search the catalog. You can also rate movies, add friends, and share lists.',
    gallery: {
      layout: 'desktop-tablet',
      screens: [
        { title: 'Desktop recommendations', image: directRecDesktop, alt: 'DirectRec desktop results showing ranked movie picks with match percentages' },
        { title: 'Tablet search', image: directRecTablet, alt: 'DirectRec search screen on a portrait tablet with a field for movies or a description' },
      ],
    },
    tools: ['Python', 'TypeScript', 'FastAPI', 'OpenAI', 'LightGBM', 'Optuna', 'Clerk', 'Docker', 'Cloud Run'],
  },
  {
    id: 'playlist-manager',
    title: 'Spotify Playlist Manager',
    period: 'Personal project',
    link: ['GitHub', 'https://github.com/chrissaia/spotify-API'],
    mark: 'tracks',
    stats: [['3', 'sorting options'], ['1', 'Spotify integration'], ['1', 'CSV export format'], ['1', 'genre breakdown']],
    description: 'A Flask app that turns a Spotify playlist into an explorable dataset. It organizes tracks by artist, genre and popularity, plots the playlist’s genre distribution and exports the results as CSV. Cached lookups cut down on repeated API calls.',
    gallery: {
      layout: 'carousel',
      screens: [
        { title: 'Tracks', theme: 'playlist', subtitle: 'Playlist explorer', entries: ['Track', 'Artist', 'Genre', 'Popularity'] },
        { title: 'Artists', theme: 'playlist', subtitle: 'Browse by artist', entries: ['Artist', 'Track count', 'Popularity'] },
        { title: 'Genres', theme: 'playlist', subtitle: 'Genre distribution', entries: ['Indie', 'Electronic', 'Pop', 'Ambient'] },
      ],
    },
  },
  {
    id: 'churn-model',
    title: 'Churn Prediction',
    period: 'Personal project',
    link: ['churn-app.chrissaia.com', 'https://churn-app.chrissaia.com'],
    mark: 'model',
    stats: [['7,043', 'customer records'], ['21', 'source columns'], ['2', 'outcome classes'], ['1', 'prediction API']],
    description: 'An end-to-end churn workflow built on the Telco Customer Churn dataset. The pipeline keeps training and inference features aligned, validates incoming data and serves predictions through a FastAPI endpoint.',
    gallery: {
      layout: 'devices',
      screens: [
        { title: 'Overview', theme: 'analysis', subtitle: 'Customer churn workflow', entries: ['Customer profile', 'Subscription', 'Services', 'Prediction'] },
        { title: 'Prediction', theme: 'analysis', subtitle: 'Customer churn prediction', entries: ['Input validation', 'Feature preparation', 'Model inference', 'Response'] },
      ],
    },
  },
];

export const experience = {
  title: 'Experience',
  description: 'Data engineering, machine learning and analytics work across fintech, consulting and applied AI.',
  entries: [
    ['Rocket Money', 'Data Engineer Intern · May–Aug 2026'],
    ['Amizen Labs', 'Deep Learning Intern · May–Aug 2025'],
    ['Wild Bay Distribution', 'Data Consultant · Sep 2024–May 2025'],
    ['York Business Improvement District', 'Data Consultant · Jan–May 2024'],
  ],
};

export const research = {
  title: 'Research & writing',
  description: 'Applied work in recommendation systems, model interpretation and retail data mining.',
  entries: [
    ['Retail data mining', 'https://drive.google.com/file/d/1WnccjiiLIIVgi6upDraorXW8KqCEmpXo/view?usp=sharing', 'Decision trees and logistic regression'],
    ['Movie recommenders', 'https://drive.google.com/file/d/10mLEbo06bpRBHM9i_BNxd6OnMufJsVTb/view?usp=sharing', 'Content-based retrieval'],
    ['Sentiment analysis', 'https://github.com/chrissaia/CS483-final-NLP-Model-Testing', 'Model interpretation with LIME and SHAP'],
  ],
};

export const earlier = [
  ['Computational Intelligence', 'https://github.com/chrissaia/Computational_Intelligence', 'NumPy implementations of optimization, reinforcement learning and neuroevolution.'],
  ['Stanford CS229 Lessons', 'https://github.com/chrissaia/Concept-Overview_StanfordCS229', 'Machine learning lessons with worked math and visualizations.'],
];
