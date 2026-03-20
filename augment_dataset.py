import pandas as pd

df = pd.read_csv("learning_disorder_dataset.csv")

# convert text column to string and remove missing values
df["text"] = df["text"].astype(str)
df = df.dropna(subset=["text"])

augmented_rows = []

for _, row in df.iterrows():

    text = str(row["text"])
    label = row["label"]
    category = row["category"]

    augmented_rows.append({
        "text": text,
        "label": label,
        "category": category
    })

    augmented_rows.append({
        "text": text + " in school activities",
        "label": label,
        "category": category
    })

    augmented_rows.append({
        "text": "child " + text,
        "label": label,
        "category": category
    })

augmented_df = pd.DataFrame(augmented_rows)

augmented_df.to_csv("learning_disorder_dataset_augmented.csv", index=False)

print("Original size:", len(df))
print("Augmented size:", len(augmented_df))