# generate_dataset.py
import numpy as np
import pandas as pd
import os

os.makedirs("data", exist_ok=True)

np.random.seed(42)
n = 2000  # Total samples

# Generate features with distinct patterns for ICU vs non-ICU
age = np.random.randint(18, 90, n)

# Create clearer patterns for ICU admission
icu_age = np.concatenate([
    np.random.normal(75, 10, n//2),  # ICU patients tend to be older
    np.random.normal(45, 15, n//2)   # Non-ICU patients younger
]).clip(18, 90)
age = np.array(icu_age, dtype=int)

gender = np.random.choice([0, 1], size=n)

# Heart rate: Higher for ICU patients
heart_rate_icu = np.random.normal(120, 15, n//2).clip(90, 200)
heart_rate_non_icu = np.random.normal(80, 10, n//2).clip(60, 100)
heart_rate = np.concatenate([heart_rate_icu, heart_rate_non_icu])

# Blood pressure patterns
bp_sys_icu = np.random.normal(160, 20, n//2).clip(120, 230)  # Higher for ICU
bp_sys_non_icu = np.random.normal(125, 15, n//2).clip(100, 150)  # Normal range
bp_sys = np.concatenate([bp_sys_icu, bp_sys_non_icu])

bp_dia_icu = np.random.normal(100, 15, n//2).clip(80, 140)
bp_dia_non_icu = np.random.normal(80, 10, n//2).clip(60, 90)
bp_dia = np.concatenate([bp_dia_icu, bp_dia_non_icu])

# Respiratory rate: Higher for ICU
resp_rate_icu = np.random.normal(28, 6, n//2).clip(20, 40)
resp_rate_non_icu = np.random.normal(16, 4, n//2).clip(12, 20)
resp_rate = np.concatenate([resp_rate_icu, resp_rate_non_icu])

# Oxygen saturation: Lower for ICU
o2_sat_icu = np.random.normal(85, 8, n//2).clip(70, 94)
o2_sat_non_icu = np.random.normal(97, 2, n//2).clip(95, 100)
o2_sat = np.concatenate([o2_sat_icu, o2_sat_non_icu])

# Temperature: Higher for ICU (fever)
temperature_icu = np.random.normal(38.5, 1.0, n//2).clip(37.5, 41)
temperature_non_icu = np.random.normal(36.8, 0.5, n//2).clip(36, 37.5)
temperature = np.concatenate([temperature_icu, temperature_non_icu])

# WBC: Higher for ICU (infection)
wbc_icu = np.random.normal(15, 5, n//2).clip(10, 30)
wbc_non_icu = np.random.normal(7, 2, n//2).clip(4, 10)
wbc = np.concatenate([wbc_icu, wbc_non_icu])

# CRP: Much higher for ICU (inflammation)
crp_icu = np.random.normal(120, 50, n//2).clip(50, 250)
crp_non_icu = np.random.normal(10, 8, n//2).clip(0, 20)
crp = np.concatenate([crp_icu, crp_non_icu])

# Comorbidities: More for ICU patients
comorbidities_icu = np.random.choice([2, 3, 4, 5], size=n//2, p=[0.2, 0.3, 0.3, 0.2])
comorbidities_non_icu = np.random.choice([0, 1, 2], size=n//2, p=[0.4, 0.4, 0.2])
comorbidities = np.concatenate([comorbidities_icu, comorbidities_non_icu])

# Create target labels: first half ICU, second half non-ICU
icu = np.array([1] * (n//2) + [0] * (n//2))

# Shuffle the data while keeping features and targets aligned
indices = np.arange(n)
np.random.shuffle(indices)

# Apply shuffling to all arrays
age = age[indices]
gender = gender[indices]
heart_rate = heart_rate[indices]
bp_sys = bp_sys[indices]
bp_dia = bp_dia[indices]
resp_rate = resp_rate[indices]
o2_sat = o2_sat[indices]
temperature = temperature[indices]
wbc = wbc[indices]
crp = crp[indices]
comorbidities = comorbidities[indices]
icu = icu[indices]

# Create DataFrame
df = pd.DataFrame({
    "age": age.astype(int),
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

# Add some noise to make it more realistic
for col in ['heart_rate', 'bp_sys', 'bp_dia', 'respiratory_rate', 
            'oxygen_saturation', 'temperature', 'wbc', 'crp']:
    df[col] += np.random.normal(0, df[col].std() * 0.1, n)
    # Re-clip values
    if col in ['oxygen_saturation']:
        df[col] = df[col].clip(60, 100)
    elif col in ['temperature']:
        df[col] = df[col].clip(34, 41)

# Calculate and display dataset statistics
print("Dataset Statistics:")
print(f"Total samples: {n}")
print(f"ICU admissions (1): {df['icu_admission'].sum()} ({df['icu_admission'].mean()*100:.1f}%)")
print(f"Non-ICU (0): {n - df['icu_admission'].sum()} ({(1-df['icu_admission'].mean())*100:.1f}%)")
print("\nFeature means by ICU admission:")
print(df.groupby('icu_admission').mean().round(2))

# Check separation quality
print("\nSeparation Analysis (ICU vs Non-ICU):")
for col in df.columns[:-1]:
    mean_icu = df[df['icu_admission'] == 1][col].mean()
    mean_non = df[df['icu_admission'] == 0][col].mean()
    diff = mean_icu - mean_non
    print(f"{col:25s} ICU: {mean_icu:6.1f} | Non: {mean_non:6.1f} | Diff: {diff:6.1f}")

csv_path = os.path.join("data", "icu_admission_dataset.csv")
df.to_csv(csv_path, index=False)
print(f"\nSaved balanced dataset to: {csv_path}")

# Save a smaller sample for demonstration
print("\nFirst 10 samples:")
print(df.head(10).to_string())