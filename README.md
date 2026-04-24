# ⚡ Smart Household Energy Advisor (PS-A07)

A powerful web-based energy analytics platform that helps households **analyze, predict, and optimize electricity usage** using data-driven insights.

---

## 🚀 Overview

Smart Energy Advisor is an intelligent web application that allows users to:

* 📊 Analyze electricity consumption trends
* 🔮 Predict next month's electricity bill using Linear Regression
* 💡 Get personalized energy-saving recommendations
* 🎯 Optimize appliance usage to reduce costs

Built as part of **Hackathon 2026**, this project combines **Data Analytics + Web Development** into a real-world solution.

---

## 🧠 Key Features

### 📋 Input Module

* Enter 6-month electricity bill & unit history
* Add custom appliances with:

  * Wattage ⚡
  * Quantity 🔢
  * Daily usage hours ⏱️

---

### 📊 Analysis Engine

* Monthly consumption trend visualization (📈 using Chart.js)
* Appliance-wise energy breakdown (🍩 Pie Chart)
* Per-appliance cost & unit calculation

📐 Formula used:

```
Units = (Wattage × Hours × 30 × Quantity) / 1000
Cost = Units × Tariff + Fixed Charges
```

---

### 🔮 Prediction System
live link https://smart-energy-home-advisor.vercel.app/


* Uses **Linear Regression (y = mx + b)**
* Predicts next month electricity bill
* Displays trend accuracy (R² score)
* Includes seasonal adjustment insights

---

### 💡 Optimization Engine

* Smart recommendations to reduce electricity bill
* Identifies high-consuming appliances
* Suggests:

  * Usage reduction
  * Replacement (energy-efficient alternatives)
* Calculates potential savings 💰

---

### 🎯 Dashboard

* Energy efficiency score
* Hotspot detection (high energy usage areas)
* Month-over-month comparison
* Full appliance report

---

## 🛠️ Tech Stack

* 🌐 HTML5
* 🎨 CSS3 (Modern UI + Animations)
* ⚡ JavaScript (Vanilla)
* 📊 Chart.js (Data Visualization)
* 🧠 Basic Machine Learning (Linear Regression)

---

## 📂 Project Structure

```
smart-energy-advisor/
│── index.html
│── assets/
│── styles/
│── scripts/
```

---

## 🚀 Getting Started

### 🔹 1. Clone Repository

```
git clone https://github.com/p2maurya/Nextech.git
```

### 🔹 2. Open Project

```
cd Nextech
```

### 🔹 3. Run

Just open `index.html` in your browser
(No backend required ✅)

---

## 📸 Screenshots

(Add UI screenshots here)

---

## 🎯 Future Enhancements

* 🔗 Backend integration (Node.js / Express)
* 🤖 Advanced ML models (Time Series Forecasting)
* 📱 Mobile app version
* ☁️ Cloud data storage
* 🔔 Smart alerts & notifications

---

## 🙌 Contribution

Contributions are welcome!
Feel free to fork this repo and submit a pull request.

---

## 📄 License

This project is licensed under the MIT License.

---

## 👨‍💻 Author

**Pradeep Maurya**
🔗 GitHub: https://github.com/p2maurya

---

## ⭐ Support

If you found this project useful, give it a ⭐ on GitHub!
