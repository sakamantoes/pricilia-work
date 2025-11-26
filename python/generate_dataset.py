# generate_dataset.py
import numpy as np
import pandas as pd
import os

os.makedirs("data", exist_ok=True)

np.random.seed(42)
n = 2000

age = np.random.randint(18, 90, n)
gender = np.random.choice([0,1], size=n)  # 0 female, 1 male
heart_rate = np.random.normal(85, 15, n).clip(40,200)
bp_sys = np.random.normal(130, 20, n).clip(70,230)
bp_dia = np.random.normal(80, 12, n).clip(40,140)
resp_rate = np.random.normal(18, 5, n).clip(8,40)
o2_sat = np.random.normal(95, 3, n).clip(60,100)
temperature = np.random.normal(37, 1.2, n).clip(34,41)
wbc = np.random.normal(8, 4, n).clip(1,50)      # x10^9/L
crp = np.random.normal(20, 25, n).clip(0,300)   # mg/L
comorbidities = np.random.poisson(1, n).clip(0,5)

# Heuristic risk score mapping -> probability of ICU admission
score = (age/90) + (2 - o2_sat/100) + (resp_rate/40) + (crp/100) + (comorbidities*0.5) + ((heart_rate-60)/140) + ((140-bp_sys)/140)
prob = 1/(1+np.exp(- (score - 1.5)))  # sigmoid mapping
icu = (np.random.rand(n) < prob).astype(int)

df = pd.DataFrame({
    "age": age,
    "gender": gender,
    "heart_rate": heart_rate.round(1),
    "bp_sys": bp_sys.round(1),
    "bp_dia": bp_dia.round(1),
    "respiratory_rate": resp_rate.round(1),
    "oxygen_saturation": o2_sat.round(1),
    "temperature": temperature.round(1),
    "wbc": wbc.round(1),
    "crp": crp.round(1),
    "comorbidities": comorbidities,
    "icu_admission": icu
})

csv_path = os.path.join("data", "icu_admission_dataset.csv")
df.to_csv(csv_path, index=False)
print("Saved synthetic dataset to:", csv_path)
print(df.head())
