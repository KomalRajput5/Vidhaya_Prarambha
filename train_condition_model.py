import pandas as pd
import joblib
import re
import nltk

from nltk.corpus import stopwords
from nltk.stem import WordNetLemmatizer

from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.multiclass import OneVsRestClassifier
from sklearn.pipeline import Pipeline
from sklearn.metrics import classification_report

# Load dataset
df = pd.read_csv("learning_disorder_dataset_expanded.csv")

# Text preprocessing tools
stop_words = set(stopwords.words("english"))
lemmatizer = WordNetLemmatizer()

def preprocess(text):

    text = str(text).lower()

    text = re.sub(r'[^a-zA-Z\s]', '', text)

    words = text.split()

    words = [w for w in words if w not in stop_words]

    words = [lemmatizer.lemmatize(w) for w in words]

    return " ".join(words)


# Apply preprocessing
df["clean_text"] = df["text"].apply(preprocess)

X = df["clean_text"]
y = df["label"]

# Stratified split (important for balanced training)
X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Machine learning pipeline
model = Pipeline([
    ("tfidf", TfidfVectorizer(
        ngram_range=(1,2),
        min_df=2
    )),
    ("classifier", OneVsRestClassifier(
        LogisticRegression(max_iter=2000)
    ))
])

# Train model
model.fit(X_train, y_train)

# Predictions
pred = model.predict(X_test)

print("\nModel Evaluation:\n")
print(classification_report(y_test, pred))

# Save model
joblib.dump(model, "condition_classifier.pkl")

print("\nModel saved as condition_classifier.pkl")