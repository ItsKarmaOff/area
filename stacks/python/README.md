# Web server with flask

Using virtual env for pip packages :

```sh
python -m venv venv && source venv/bin/activate

pip install -r requirements.txt
```

If you need to export pip packages :

```sh
pip freeze > requirements.txt
```

Run this command from the root of python-stack folder in order to run the flask web server :

```sh
python -m flask --app main run --host=0.0.0.0 --debug
```


### Don't work with python 1.13