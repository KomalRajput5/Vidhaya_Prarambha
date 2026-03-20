import pandas as pd
import random

df = pd.read_csv("learning_disorder_dataset_augmented.csv")

expanded_rows = []

teacher_templates = [
    "teacher reports the child {}",
    "teacher observes that the child {}",
    "teacher noticed the student {}"
]

parent_templates = [
    "parent reports the child {}",
    "parent observes that the child {}",
    "caregiver noticed the child {}"
]

context_suffix = [
    "during classroom activities",
    "while completing school tasks",
    "during learning activities"
]

for _, row in df.iterrows():

    text = str(row["text"])
    label = row["label"]
    category = row["category"]

    # original
    expanded_rows.append({
        "text": text,
        "label": label,
        "category": category
    })

    # teacher observation
    expanded_rows.append({
        "text": random.choice(teacher_templates).format(text),
        "label": label,
        "category": category
    })

    # parent observation
    expanded_rows.append({
        "text": random.choice(parent_templates).format(text),
        "label": label,
        "category": category
    })

    # contextual version
    expanded_rows.append({
        "text": f"{text} {random.choice(context_suffix)}",
        "label": label,
        "category": category
    })

expanded_df = pd.DataFrame(expanded_rows)

# remove duplicates
expanded_df = expanded_df.drop_duplicates()

expanded_df.to_csv("learning_disorder_dataset_expanded.csv", index=False)

print("Original size:", len(df))
print("Expanded size:", len(expanded_df))