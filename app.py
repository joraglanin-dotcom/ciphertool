from flask import Flask, render_template, request, jsonify
import base64

app = Flask(__name__)

ALPHABETS = {
    "en_lower": "abcdefghijklmnopqrstuvwxyz",
    "en_upper": "ABCDEFGHIJKLMNOPQRSTUVWXYZ",

    "ru_lower": "абвгдеёжзийклмнопрстуфхцчшщъыьэюя",
    "ru_upper": "АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ",

    "uk_lower": "абвгґдеєжзиіїйклмнопрстуфхцчшщьюя",
    "uk_upper": "АБВГҐДЕЄЖЗИІЇЙКЛМНОПРСТУФХЦЧШЩЬЮЯ",

    "de_lower": "abcdefghijklmnopqrstuvwxyzäöüß",
    "de_upper": "ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜẞ",
}

MORSE_CODE = {
    # English
    'a': '.-', 'b': '-...', 'c': '-.-.', 'd': '-..', 'e': '.',
    'f': '..-.', 'g': '--.', 'h': '....', 'i': '..', 'j': '.---',
    'k': '-.-', 'l': '.-..', 'm': '--', 'n': '-.', 'o': '---',
    'p': '.--.', 'q': '--.-', 'r': '.-.', 's': '...', 't': '-',
    'u': '..-', 'v': '...-', 'w': '.--', 'x': '-..-', 'y': '-.--',
    'z': '--..',

    # Russian
    'а': '.-', 'б': '-...', 'в': '.--', 'г': '--.', 'д': '-..',
    'е': '.', 'ё': '.', 'ж': '...-', 'з': '--..', 'и': '..',
    'й': '.---', 'к': '-.-', 'л': '.-..', 'м': '--', 'н': '-.',
    'о': '---', 'п': '.--.', 'р': '.-.', 'с': '...', 'т': '-',
    'у': '..-', 'ф': '..-.', 'х': '....', 'ц': '-.-.', 'ч': '---.',
    'ш': '----', 'щ': '--.-', 'ъ': '--.--', 'ы': '-.--', 'ь': '-..-',
    'э': '..-..', 'ю': '..--', 'я': '.-.-',

    # Ukrainian
    'і': '..', 'ї': '.---.', 'є': '..-..', 'ґ': '--.',

    # Numbers
    '0': '-----', '1': '.----', '2': '..---', '3': '...--',
    '4': '....-', '5': '.....', '6': '-....', '7': '--...',
    '8': '---..', '9': '----.',

    # Punctuation
    '.': '.-.-.-',
    ',': '--..--',
    '?': '..--..',
    '!': '-.-.--',
    ':': '---...',
    ';': '-.-.-.',
    '(': '-.--.',
    ')': '-.--.-',
    '-': '-....-',
    '/': '-..-.',
    '@': '.--.-.',
    '"': '.-..-.',
    "'": '.----.',
    ' ': '/'
}

REVERSE_MORSE_CODE = {value: key for key, value in MORSE_CODE.items()}


def shift_char_in_alphabet(char, alphabet, shift):
    if char in alphabet:
        idx = alphabet.index(char)
        return alphabet[(idx + shift) % len(alphabet)]
    return None


def mirror_char_in_alphabet(char, alphabet):
    if char in alphabet:
        idx = alphabet.index(char)
        return alphabet[-idx - 1]
    return None


def detect_alphabet_group(char):
    for key, alphabet in ALPHABETS.items():
        if char in alphabet:
            prefix = key.split("_")[0]
            case_type = key.split("_")[1]
            return prefix, case_type
    return None, None


def caesar(text, shift):
    result = ""

    for char in text:
        encrypted = None
        for alphabet in ALPHABETS.values():
            encrypted = shift_char_in_alphabet(char, alphabet, shift)
            if encrypted is not None:
                break
        result += encrypted if encrypted is not None else char

    return result


def caesar_decrypt(text, shift):
    return caesar(text, -shift)


def atbash(text):
    result = ""

    for char in text:
        encrypted = None
        for alphabet in ALPHABETS.values():
            encrypted = mirror_char_in_alphabet(char, alphabet)
            if encrypted is not None:
                break
        result += encrypted if encrypted is not None else char

    return result


def reverse_text(text):
    return text[::-1]


def rot13(text):
    result = ""
    for char in text:
        if char in ALPHABETS["en_lower"]:
            idx = ALPHABETS["en_lower"].index(char)
            result += ALPHABETS["en_lower"][(idx + 13) % 26]
        elif char in ALPHABETS["en_upper"]:
            idx = ALPHABETS["en_upper"].index(char)
            result += ALPHABETS["en_upper"][(idx + 13) % 26]
        else:
            result += char
    return result


def base64_encode(text):
    return base64.b64encode(text.encode("utf-8")).decode("utf-8")


def base64_decode(text):
    try:
        return base64.b64decode(text.encode("utf-8")).decode("utf-8")
    except Exception:
        return "Ошибка: некорректная строка Base64"


def clean_key_by_group(key, group, case_type="lower"):
    alphabet_key = f"{group}_{case_type}"
    if alphabet_key not in ALPHABETS:
        return ""
    alphabet = ALPHABETS[alphabet_key]
    return "".join(ch for ch in key if ch in alphabet)


def vigenere_encrypt(text, key):
    if not key:
        return "Ошибка: введите ключ"

    text_group = None
    for ch in text:
        group, _ = detect_alphabet_group(ch)
        if group in ("en", "ru", "uk"):
            text_group = group
            break

    if text_group is None:
        return "Ошибка: текст не содержит поддерживаемых букв для Vigenère"

    cleaned_key = clean_key_by_group(key.lower(), text_group, "lower")
    if not cleaned_key:
        return f"Ошибка: ключ должен содержать буквы алфавита '{text_group}'"

    lower_alphabet = ALPHABETS[f"{text_group}_lower"]
    upper_alphabet = ALPHABETS[f"{text_group}_upper"]

    result = ""
    key_index = 0

    for char in text:
        if char in lower_alphabet:
            shift = lower_alphabet.index(cleaned_key[key_index % len(cleaned_key)])
            idx = lower_alphabet.index(char)
            result += lower_alphabet[(idx + shift) % len(lower_alphabet)]
            key_index += 1
        elif char in upper_alphabet:
            shift = lower_alphabet.index(cleaned_key[key_index % len(cleaned_key)])
            idx = upper_alphabet.index(char)
            result += upper_alphabet[(idx + shift) % len(upper_alphabet)]
            key_index += 1
        else:
            result += char

    return result


def vigenere_decrypt(text, key):
    if not key:
        return "Ошибка: введите ключ"

    text_group = None
    for ch in text:
        group, _ = detect_alphabet_group(ch)
        if group in ("en", "ru", "uk"):
            text_group = group
            break

    if text_group is None:
        return "Ошибка: текст не содержит поддерживаемых букв для Vigenère"

    cleaned_key = clean_key_by_group(key.lower(), text_group, "lower")
    if not cleaned_key:
        return f"Ошибка: ключ должен содержать буквы алфавита '{text_group}'"

    lower_alphabet = ALPHABETS[f"{text_group}_lower"]
    upper_alphabet = ALPHABETS[f"{text_group}_upper"]

    result = ""
    key_index = 0

    for char in text:
        if char in lower_alphabet:
            shift = lower_alphabet.index(cleaned_key[key_index % len(cleaned_key)])
            idx = lower_alphabet.index(char)
            result += lower_alphabet[(idx - shift) % len(lower_alphabet)]
            key_index += 1
        elif char in upper_alphabet:
            shift = lower_alphabet.index(cleaned_key[key_index % len(cleaned_key)])
            idx = upper_alphabet.index(char)
            result += upper_alphabet[(idx - shift) % len(upper_alphabet)]
            key_index += 1
        else:
            result += char

    return result


def xor_encrypt(text, key):
    if not key:
        return "Ошибка: введите ключ"

    text_bytes = text.encode("utf-8")
    key_bytes = key.encode("utf-8")

    result = bytes(
        text_bytes[i] ^ key_bytes[i % len(key_bytes)]
        for i in range(len(text_bytes))
    )
    return result.hex()


def xor_decrypt(hex_text, key):
    if not key:
        return "Ошибка: введите ключ"

    try:
        encrypted_bytes = bytes.fromhex(hex_text.strip())
    except ValueError:
        return "Ошибка: для расшифровки XOR нужен HEX-текст"

    key_bytes = key.encode("utf-8")
    result = bytes(
        encrypted_bytes[i] ^ key_bytes[i % len(key_bytes)]
        for i in range(len(encrypted_bytes))
    )

    try:
        return result.decode("utf-8")
    except UnicodeDecodeError:
        return "Ошибка: не удалось декодировать результат XOR"


def binary_encode(text):
    return " ".join(format(byte, "08b") for byte in text.encode("utf-8"))


def binary_decode(binary_text):
    try:
        bits = "".join(binary_text.split())
        if len(bits) % 8 != 0:
            return "Ошибка: бинарная строка должна делиться на 8"

        data = bytes(int(bits[i:i+8], 2) for i in range(0, len(bits), 8))
        return data.decode("utf-8")
    except Exception:
        return "Ошибка: некорректная бинарная строка"


def morse_encode(text):
    return " ".join(MORSE_CODE.get(c.lower(), c) for c in text)


def morse_decode(text):
    try:
        words = text.strip().split(" / ")
        decoded_words = []

        for word in words:
            letters = word.split()
            decoded_word = "".join(REVERSE_MORSE_CODE.get(letter, "?") for letter in letters)
            decoded_words.append(decoded_word)

        return " ".join(decoded_words)
    except Exception:
        return "Ошибка: некорректная строка Морзе"


def process_cipher(text, cipher, key, mode, shift):
    if cipher == "caesar":
        return caesar(text, shift) if mode == "encrypt" else caesar_decrypt(text, shift)
    elif cipher == "atbash":
        return atbash(text)
    elif cipher == "reverse":
        return reverse_text(text)
    elif cipher == "rot13":
        return rot13(text)
    elif cipher == "base64":
        return base64_encode(text) if mode == "encrypt" else base64_decode(text)
    elif cipher == "vigenere":
        return vigenere_encrypt(text, key) if mode == "encrypt" else vigenere_decrypt(text, key)
    elif cipher == "xor":
        return xor_encrypt(text, key) if mode == "encrypt" else xor_decrypt(text, key)
    elif cipher == "binary":
        return binary_encode(text) if mode == "encrypt" else binary_decode(text)
    elif cipher == "morse":
        return morse_encode(text) if mode == "encrypt" else morse_decode(text)
    else:
        return "Ошибка: неизвестный метод шифрования"


@app.route("/", methods=["GET"])
def home():
    return render_template(
        "index.html",
        result_text=None,
        text="",
        cipher="caesar",
        shift=3,
        key="",
        mode="encrypt"
    )


@app.route("/process", methods=["POST"])
def process():
    data = request.get_json(silent=True) or {}

    text = data.get("text", "")
    cipher = data.get("cipher", "caesar")
    key = data.get("key", "")
    mode = data.get("mode", "encrypt")

    try:
        shift = int(data.get("shift", 3))
    except (ValueError, TypeError):
        shift = 3

    result_text = process_cipher(text, cipher, key, mode, shift)
    return jsonify({"result": result_text})


if __name__ == "__main__":
    app.run(debug=True)
    
    import os

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port)